// @ts-check
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    browserName: "chromium",
    viewport: { width: 1280, height: 1200 },
    trace: "retain-on-failure",
  },
});
