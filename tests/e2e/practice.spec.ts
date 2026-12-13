import { test, expect, button, fits } from './browser'

test('语法库检索、收藏、批注、专项练习', async ({ page }) => {
  await page.goto('./#/practice/grammar')
  await page.getByLabel('搜索知识点').fill('être')
  await button(page, '收藏').first().click()
  await page.reload()
  await button(page, '只看收藏').click()
  await expect(button(page, '取消收藏')).toHaveCount(1)
  await button(page, /主语代词与/).click()
  await button(page, '记笔记').click()
  await page.getByLabel('学习笔记').fill('Vous êtes · 第二人称 #联诵')
  await button(page, /Vous$/).click()
  await button(page, '提交答案').click()
  await expect(page.getByText('回答正确')).toBeVisible()
  await button(page, '下一题').click()
  await page.getByLabel('你的答案').fill('sommes')
  await page.getByLabel('你的答案').press('Enter')
  await expect(page.getByText('回答正确')).toBeVisible()
  await page.reload()
  await button(page, /主语代词与/).click()
  await button(page, '查看笔记').click()
  await expect(page.getByLabel('学习笔记')).toHaveValue('Vous êtes · 第二人称 #联诵')
})

test('导入个人阅读材料，主动查词、核对译文、移除原文', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./#/humanities')
  await button(page, '导入文章').click()
  await page.getByLabel('篇名').fill('自编片段')
  await page.getByPlaceholder('在这里粘贴法语原文…').fill('Je lis un livre.\t我在读一本书。')
  await button(page, '保存并阅读').click()
  await expect(page.getByText('我在读一本书。')).toHaveCount(0)
  await button(page, 'livre').click()
  await expect(page.getByText('/livʁ/')).toBeVisible()
  await button(page, '收藏').first().click()
  await button(page, '双语对照').click()
  await expect(page.getByText('我在读一本书。')).toBeVisible()
  await fits(page)
  await button(page, '删除原文').click()
  await button(page, '确认删除原文').click()
  await page.reload()
  await expect(page.getByLabel('选择阅读材料')).not.toContainText('自编片段')
})

test('听写提交前隐藏答案，动词练习可作答与重练', async ({ page }) => {
  await page.goto('./#/practice/dictation')
  await page.getByLabel('训练题型').selectOption({ label: '听音拼写' })
  await button(page, '开始默写').click()
  await expect(page.locator('.feedback')).toHaveCount(0)
  await button(page, '播放法语').first().click()
  await page.getByLabel('你的答案').fill('erroné')
  await button(page, '提交答案').click()
  await expect(page.locator('.feedback')).toContainText('参考答案')
  await page.goto('./#/practice/verbs')
  await button(page, '开始训练').click()
  await page.getByLabel('你的答案').fill('erroné')
  await button(page, '提交答案').click()
  await expect(page.locator('.feedback')).toContainText('参考答案')
  await page.goto('./#/review')
  await expect(page.locator('main')).toContainText('错题')
})

test('导入 CSV 个人词条、搜索、重开并导出 JSON', async ({ page }) => {
  await page.goto('./#/practice/words')
  await page.getByText('导入与导出').click()
  await page.getByLabel('选择词库文件').setInputFiles({
    name: 'personal.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('fr,zh,pos\npoème,诗,n.m.'),
  })
  await button(page, '确认导入').click()
  await page.reload()
  await page.getByPlaceholder('搜索法语、释义或搭配').fill('poeme')
  await expect(page.locator('main')).toContainText('poème')
  await page.getByText('导入与导出').click()
  const downloaded = page.waitForEvent('download')
  await button(page, '导出 JSON').click()
  const file = await downloaded
  const content = await (await file.createReadStream()).toArray()
  expect(JSON.parse(Buffer.concat(content).toString())).toEqual([
    expect.objectContaining({ fr: 'poème', zh: '诗', pos: 'n.m.' }),
  ])
})
