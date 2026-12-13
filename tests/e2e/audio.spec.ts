import type { Page } from '@playwright/test'
import { test, button, expect } from './browser'

async function observePlayback(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener('timeupdate', () => {
        if (this.currentTime > 0) document.documentElement.dataset.audioPlayed = 'true'
      })
      return original.call(this)
    }
  })
}

test('明确拒绝麦克风后显示可操作的提示', async ({ page, context }) => {
  await context.grantPermissions([])
  await page.goto('./#/practice/speaking')
  await button(page, '开始录音').first().click()
  await expect(page.getByText(/无法访问麦克风/).first()).toBeVisible()
  await expect(button(page, '开始录音').first()).toBeEnabled()
})

test('Chromium 虚拟麦克风经 MediaRecorder 录入、回放，刷新后保留', async ({ page, context }) => {
  await observePlayback(page)
  await context.grantPermissions(['microphone'])
  await page.goto('./#/practice/speaking')
  await button(page, '开始录音').first().click()
  await expect(button(page, '结束录音').first()).toBeVisible()
  // Let the virtual device produce a real, non-empty, decodable stream.
  await page.waitForTimeout(1600)
  await button(page, '结束录音').first().click()
  await button(page, '播放录音').first().click()
  await expect(page.locator('html')).toHaveAttribute('data-audio-played', 'true')
  await page.goto('./#/settings')
  await page.reload()
  await page.getByText('管理本机录音').click()
  await page.locator('.af-entry').first().click()
  await expect(button(page, '播放录音').first()).toBeVisible()
  page.once('dialog', (d) => d.accept())
  await button(page, '删除录音').first().click()
  await expect(page.getByText(/本机还没有录音/)).toBeVisible()
})

test('没有系统合成音时可播放本地法语音频', async ({ page }) => {
  await observePlayback(page)
  await page.addInitScript(() => {
    Object.defineProperty(speechSynthesis, 'getVoices', { value: () => [] })
  })
  await page.goto('./#/practice/speaking')
  await button(page, '听示范').first().click()
  await expect(page.locator('html')).toHaveAttribute('data-audio-played', 'true')
})

test('听力原文仅在答题后显示，实际听完才可交卷，记录语速', async ({ page }) => {
  await page.goto('./#/practice/listening')
  const transcript = 'Quel est votre prénom'
  await page.getByLabel('语速').selectOption('0.8')
  await button(page, /名$/).click()
  await expect(button(page, '提交答案')).toBeDisabled()
  await button(page, '播放听力').click()
  await expect(button(page, '提交答案')).toBeEnabled({ timeout: 15_000 })
  await expect(page.locator('main')).not.toContainText(transcript)
  await button(page, '提交答案').click()
  await expect(page.locator('main')).toContainText(transcript)
  await page.reload()
  await expect(page.locator('main')).toContainText(/0\.8×\s*答对 1 \/ 1/)
})
