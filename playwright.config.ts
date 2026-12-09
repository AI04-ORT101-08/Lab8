import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: "http://localhost:5173" },
  webServer: [
    { command: "npm run start:e2e -w server", url: "http://localhost:3001/api/tasks", reuseExistingServer: !process.env.CI, timeout: 120_000 },
    { command: "npm run dev -w client", url: "http://localhost:5173", reuseExistingServer: !process.env.CI, timeout: 120_000 },
  ],
});
