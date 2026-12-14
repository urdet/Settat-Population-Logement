import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  workers: 1,
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4182 --strictPort',
    url: 'http://127.0.0.1:4182',
  },
  use: {
    baseURL: 'http://127.0.0.1:4182',
    channel: process.env.PW_CHANNEL || 'chrome',
    launchOptions: { args: ['--disable-webgl'] },
  },
})
