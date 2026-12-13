import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const cloudTest = process.env.PW_CLOUD_TEST === '1'
const baseURL = cloudTest
  ? 'http://127.0.0.1:4178/'
  : process.env.PW_BASE_URL || 'http://127.0.0.1:3000/'

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: cloudTest ? '**/cloud.spec.ts' : '**/*.spec.ts',
  testIgnore: cloudTest ? [] : ['**/cloud.spec.ts'],
  reporter: 'list',
  timeout: 60_000,
  workers: 2,
  forbidOnly: !!process.env.CI,
  expect: { timeout: 7_000 },
  use: {
    baseURL,
    browserName: 'chromium',
    locale: 'zh-CN',
    // Run with a virtual device. Never ask for access to the developer’s own mic.
    launchOptions: {
      executablePath:
        process.env.PW_CHROMIUM ||
        (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
      args: ['--use-fake-device-for-media-stream'],
    },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    viewport: { width: 1366, height: 900 },
  },
  webServer: cloudTest
    ? {
        command: 'npm run dev -- --host 127.0.0.1 --port 4178 --strictPort',
        url: baseURL,
        reuseExistingServer: false,
        env: {
          VITE_SUPABASE_URL: 'https://atelier.test',
          VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
        },
      }
    : process.env.PW_BASE_URL
      ? undefined
      : {
          command: 'npm run dev -- --host 127.0.0.1 --port 3000 --strictPort',
          url: baseURL,
          reuseExistingServer: !process.env.CI,
        },
})
