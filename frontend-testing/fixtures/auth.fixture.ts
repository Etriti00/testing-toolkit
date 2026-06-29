// ─── Auth Fixture ────────────────────────────────────────────────────────────
// Provides authenticated browser state for E2E tests

import { test as base, Page } from "@playwright/test";

type AuthFixture = {
  authenticatedPage: Page;
  adminPage: Page;
};

export const test = base.extend<AuthFixture>({
  authenticatedPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: "auth/user.json",
    });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  adminPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: "auth/admin.json",
    });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },
});

export { expect } from "@playwright/test";

// ─── Setup Script (run once to save auth state) ─────────────────────────────
// Run: npx playwright test --config=auth.setup.ts

import { Page as PWPage } from "@playwright/test";

export async function saveAuthState(page: PWPage, email: string, password: string, path: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL("/dashboard");

  // Save storage state (cookies, localStorage)
  await page.context().storageState({ path });
}
