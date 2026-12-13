import { test, button, expect, fits } from './browser'

test('页面跳转、深链接刷新和窄屏布局', async ({ page }, info) => {
  await page.goto('./')
  await expect(page.getByText('开始学习', { exact: true }).first()).toBeVisible()
  await fits(page)
  await page.screenshot({
    path: info.outputPath('desktop.png'),
    fullPage: true,
  })
  await page.setViewportSize({ width: 375, height: 812 })
  for (const route of [
    '',
    'courses',
    'lesson/a0-01',
    'lesson/a1-01',
    'practice',
    'practice/grammar',
    'practice/phonics',
    'practice/words',
    'practice/dictation',
    'practice/verbs',
    'practice/listening',
    'practice/speaking',
    'practice/reading',
    'practice/writing',
    'humanities',
    'homework',
    'review',
    'profile',
    'settings',
  ]) {
    await test.step(route || 'home', async () => {
      await page.goto('./#/' + route)
      await page.reload()
      await expect(page.locator('main')).toBeVisible()
      await expect(page.locator('main h1')).toBeVisible()
      await expect(page.locator('main')).toContainText(/[\u4e00-\u9fff]/)
      await fits(page)
      await page.screenshot({
        path: info.outputPath((route || 'home').replaceAll('/', '-') + '.png'),
        fullPage: true,
      })
    })
  }
})

test('离线重新加载词典并搜索，再恢复联网', async ({ page, context }) => {
  test.skip(!process.env.PW_PWA, '需在生产构建下测试')
  await page.goto('./')
  await expect(page.getByText('开始学习', { exact: true }).first()).toBeVisible()
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(true)
  await context.setOffline(true)
  await page.goto('./#/practice/words')
  await page.reload()
  await page.getByPlaceholder('搜索法语、释义或搭配').fill('café')
  await expect(page.locator('main')).toContainText('咖啡')
  await context.setOffline(false)
  await page.reload()
  await expect(button(page, '添加词汇')).toBeEnabled()
})
