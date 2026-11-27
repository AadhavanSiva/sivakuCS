import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

// `npm run screenshot:home`: regenerates the exam workspace picture on the
// home page (public/home/workspace.webp) with scripts/screenshot-home.spec.ts.
// It uses the browser tests' servers and test login, but is not one of the
// tests: `npm run test:e2e` only looks in e2e/.
export default defineConfig({
  ...base,
  testDir: "scripts",
  testMatch: /screenshot-home\.spec\.ts/,
  retries: 0,
  reporter: [["list"]],
  projects: [{ name: "screenshot" }],
});
