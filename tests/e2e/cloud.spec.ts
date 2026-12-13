import { test, expect, button } from './browser'
import type { Route, Page } from '@playwright/test'
import type { Journal } from '../../src/data/records'

/** Local integration test for auth state, the offline journal and client-side sync.
 * No external service. PostgreSQL policy enforcement is tested separately. */
const account = {
  id: 'db2efdd2-be8f-4b25-933b-27457cd62e69',
  email: 'learner@example.test',
}
const fakeToken = ['header', 'claims', 'signature']
  .map((part) => Buffer.from(JSON.stringify({ part, sub: account.id })).toString('base64url'))
  .join('.')
interface Row {
  revision: number
  generation: string
  document: Journal
}

test('本地模拟 Supabase 服务，双端登录、离线并行编辑、自动合并与退出', async ({
  page,
  browser,
  baseURL,
}) => {
  const phone = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
  })
  let row: Row | undefined
  const intercept = async (route: Route) => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.origin !== 'https://atelier.test') return route.abort('blockedbyclient')
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'POST,GET,PATCH,OPTIONS',
      'access-control-allow-headers': '*',
    }
    const respond = (json: unknown, status = 200) => route.fulfill({ headers, status, json })
    if (req.method() === 'OPTIONS') return respond({})
    if (url.pathname === '/auth/v1/token')
      return respond({
        access_token: fakeToken,
        token_type: 'bearer',
        refresh_token: 'local-only',
        expires_in: 3600,
        user: account,
      })
    if (url.pathname === '/auth/v1/logout') return respond({})
    if (url.pathname !== '/rest/v1/atelier_profiles') return respond({}, 404)
    expect(req.headers().authorization).toEqual('Bearer ' + fakeToken)
    if (req.method() === 'GET') return respond(row ? [row] : [])
    const body = req.postDataJSON()
    if (req.method() === 'POST') {
      expect(body.user_id).toBe(account.id)
      if (row) return respond({ code: '23505' }, 409)
    } else {
      expect(req.method()).toBe('PATCH')
      if (
        url.searchParams.get('revision') !== 'eq.' + row?.revision ||
        url.searchParams.get('generation') !== 'eq.' + row?.generation
      )
        return respond([])
    }
    row = body
    return respond(
      req.headers().accept?.includes('object')
        ? { revision: body.revision }
        : [{ revision: body.revision }],
    )
  }
  const login = async (tab: Page) => {
    await tab.route(/^https:\/\//, intercept)
    await tab.goto('./#/settings')
    await tab.getByLabel('账号邮箱').fill(account.email)
    await tab.getByLabel('密码').fill('only-for-local-test')
    await button(tab, '登录并启用同步').click()
    await expect(button(tab, '退出账号')).toBeVisible()
    await expect(
      tab
        .locator('main')
        .getByText(/已同步 ·/)
        .first(),
    ).toBeVisible()
  }
  const annotate = async (tab: Page, id: string, note: string) => {
    await tab.goto('./#/lesson/' + id)
    await button(tab, '记笔记').last().click()
    await tab.getByLabel('学习笔记').fill(note)
    await tab.goto('./#/settings')
    await expect(tab.getByText('本机已保存').first()).toBeVisible()
  }
  await login(page)
  await login(phone)
  // The dev server does not run a service worker. Load the classroom before disconnecting.
  await phone.goto('./#/lesson/a0-02')
  await expect(button(phone, '记笔记').last()).toBeVisible()
  await phone.context().setOffline(true)
  await annotate(phone, 'a0-02', '手机离线笔记')
  await annotate(page, 'a0-01', '桌面笔记')
  await button(page, '立即同步').click()
  await expect.poll(() => row?.document.data.notes.length).toBe(1)
  await phone.context().setOffline(false)
  await expect.poll(() => row?.document.data.notes.length).toBe(2)
  await button(page, '立即同步').click()
  await page.goto('./#/lesson/a0-02')
  await button(page, '查看笔记').last().click()
  await expect(page.getByLabel('学习笔记')).toHaveValue('手机离线笔记')
  await page.goto('./#/settings')
  await button(page, '退出账号').click()
  await expect(button(page, '登录并启用同步')).toBeVisible()
  await page.goto('./#/lesson/a0-02')
  await expect(button(page, '记笔记').last()).toBeVisible()
  await expect(button(page, '查看笔记')).toHaveCount(0)
  await phone.close()
})
