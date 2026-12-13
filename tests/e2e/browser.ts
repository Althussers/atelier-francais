import { test as base, expect, type Page } from '@playwright/test'

export const test = base.extend<{ uncaught: string[] }>({
  uncaught: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await use(errors)
      expect(errors, '浏览器中未处理的异常').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
export function button(page: Page, name: string | RegExp) {
  return page.getByRole('button', { name, exact: typeof name === 'string' })
}

export async function fits(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  expect(overflow, page.url()).toBeLessThanOrEqual(1)
}
