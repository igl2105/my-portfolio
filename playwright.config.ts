import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  timeout: 100000,
  expect: { timeout: 15000 },
  reporter: "list",
  use: {
    baseURL: process.env.BASE_URL || "http://127.0.0.1:3100",
    viewport: { width: 1344, height: 800 },
    screenshot: "only-on-failure",
    channel: process.env.CHANNEL || "chrome",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  outputDir: "test-results/checks",
});
