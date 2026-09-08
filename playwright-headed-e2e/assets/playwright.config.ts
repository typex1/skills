import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  retries: 0,
  reporter: [['list']],
  use: {
    // Use 127.0.0.1, not localhost — a local proxy intercepts the
    // localhost hostname for CLI tools on this machine.
    baseURL: 'http://127.0.0.1:5173',
    screenshot: 'only-on-failure',
    launchOptions: {
      // Slow-motion delay (ms) between actions so headed runs are watchable.
      slowMo: 400,
    },
  },
});
