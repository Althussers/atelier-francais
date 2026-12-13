import { test, expect, button, fits } from './browser'
import type { Page } from '@playwright/test'
import type { State } from '../../src/types'
import { readFile } from 'node:fs/promises'

async function backup(page: Page) {
  await page.goto('./#/settings')
  const download = page.waitForEvent('download')
  await button(page, '导出备份').click()
  const file = await download
  const path = await file.path()
  const envelope = JSON.parse(await readFile(path, 'utf8'))
  expect(envelope.app).toBe('atelier-francais')
  expect(envelope.recordings).toBeUndefined()
  return { path, state: envelope.data as State }
}

test('从新课开始，完成课堂练习、提交作业、订正、备份与跨日复习', async ({ page }, info) => {
  await page.goto('./')
  await page.getByText('开始学习', { exact: true }).first().click()
  await expect(page).toHaveURL(/#\/lesson\/a0-01$/)
  await page.screenshot({ path: info.outputPath('lesson.png'), fullPage: true })
  await button(page, '学习词汇与对话').click()
  await button(page, '开始课堂练习').click()
  const main = page.locator('main')
  for (const [i, answer] of ['J', '名', 'W', 'Lina'].entries()) {
    if (i === 1) {
      await expect(main).not.toContainText('Quel est votre prénom')
      await button(page, '播放法语').first().click()
    }
    if (i < 2)
      await button(page, new RegExp(answer + '$'))
        .first()
        .click()
    else await main.getByRole('textbox').first().fill(answer)
    await button(page, '提交答案').click()
    await button(page, i === 3 ? '完成练习' : '下一题').click()
  }
  await page.getByLabel('我的表达').fill('Bonjour, je m’appelle Marie. M, A, R, I, E.')
  await button(page, '查看参考表达').click()
  await button(page, '完成自评').click()
  await button(page, '完成本课，前往作业').click()
  await expect(page).toHaveURL(/#\/homework\/a0-01$/)
  await expect(main).not.toContainText('épeler le prénom Luc')
  await expect(main).not.toContainText('Léo')
  await main.getByRole('textbox').first().fill('G')
  await button(page, /L, U, C\.$/).click()
  await main.getByRole('textbox').last().fill('Leo')
  await page.waitForTimeout(400)
  await page.reload()
  await expect(main.getByRole('textbox').last()).toHaveValue('Leo')
  await button(page, '提交作业').click()
  await expect(main).toContainText('Léo')
  await button(page, '开始订正').click()
  const input = main.getByRole('textbox').last()
  await input.fill('L')
  await button(page, 'é').last().click()
  await expect(input).toHaveValue('Lé')
  await input.press('o')
  await button(page, '提交订正').click()
  await page.reload()
  await expect(main).toContainText('Léo')
  await fits(page)
  const { path, state } = await backup(page)
  expect(state.completed['a0-01']).toBeTruthy()
  expect(state.assignments).toHaveLength(1)
  expect(state.submissions).toHaveLength(2)
  expect(state.attempts.filter((a) => a.source === 'lesson' && a.correct)).toHaveLength(4)
  expect(state.attempts.filter((a) => !a.correct).map((a) => a.answer)).toEqual(['Leo'])
  expect(state.attempts.some((a) => a.answer === 'Léo' && a.correct)).toBe(true)

  page.on('dialog', async (d) => {
    await d.accept(d.type() === 'prompt' ? '清空' : undefined)
  })
  await Promise.all([page.waitForEvent('load'), button(page, '清空本机档案').click()])
  expect((await backup(page)).state.attempts).toHaveLength(0)
  await page.getByLabel('选择备份文件').setInputFiles(path)
  await expect(page.getByText('备份已恢复。')).toBeVisible()
  await page.reload()
  expect((await backup(page)).state.attempts).toEqual(state.attempts)

  // Only move the browser clock. No manufactured attempts or database edits.
  await page.clock.setFixedTime(new Date(Date.now() + 86_400_000 + 60_000))
  await page.goto('./#/review')
  await page.reload()
  await button(page, /开始复习/)
    .first()
    .click()
  await expect(button(page, '提交答案')).toBeVisible()
})

test('两个标签页同时记笔记。无效备份不会覆盖现有记录', async ({ page, context }) => {
  const other = await context.newPage()
  const sessions = [
    [page, 'a0-01', '字母表 #笔记'],
    [other, 'a0-02', '元音 #笔记'],
  ] as const
  await Promise.all(
    sessions.map(async ([tab, id]) => {
      await tab.goto('./#/lesson/' + id)
      await button(tab, '记笔记').last().click()
    }),
  )
  await Promise.all(sessions.map(([tab, _, text]) => tab.getByLabel('学习笔记').fill(text)))
  await page.goto('./#/settings')
  await expect(page.getByText('本机已保存').first()).toBeVisible()
  await page.getByLabel('选择备份文件').setInputFiles({
    name: 'broken.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await expect(page.getByText(/现有学习记录未修改/)).toBeVisible()
  await page.reload()
  const { state } = await backup(page)
  expect(state.notes.map((n) => n.body).sort()).toEqual(sessions.map(([, , text]) => text).sort())
})
