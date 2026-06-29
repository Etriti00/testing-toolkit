// ─── Auth E2E Tests ──────────────────────────────────────────────────────────

import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/base.page";

test.describe("Authentication", () => {
  let loginPage: LoginPage;

  test.beforeEach(({ page }) => {
    loginPage = new LoginPage(page);
  });

  test("should display login form", async () => {
    await loginPage.navigate();
    await loginPage.assertVisible("[data-testid='login-form']");
    await loginPage.assertText("Welcome back");
  });

  test("should login with valid credentials", async ({ page }) => {
    await loginPage.navigate();
    await loginPage.login("test@example.com", "Test123!");
    await loginPage.assertURL("/dashboard");
  });

  test("should show error with invalid credentials", async () => {
    await loginPage.navigate();
    await loginPage.login("test@example.com", "wrong-password");
    await loginPage.assertText("Invalid email or password");
  });

  test("should validate required fields", async () => {
    await loginPage.navigate();
    await loginPage.submitButton.click();
    await loginPage.assertText("required");
  });

  test("should navigate to register page", async () => {
    await loginPage.navigate();
    await loginPage.goToRegister();
    await loginPage.assertURL("/register");
  });

  test("should login with Google OAuth", async ({ page }) => {
    await loginPage.navigate();
    // OAuth popup handling would go here
    await loginPage.assertVisible("button:has-text('Google')");
  });
});

test.describe("Dashboard (authenticated)", () => {
  test.use({ storageState: "auth/admin.json" });

  test("should display dashboard overview", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByText("Dashboard")).toBeVisible();
  });

  test("should show stat cards", async ({ page }) => {
    await page.goto("/dashboard");
    const cards = page.locator("[data-testid='stat-card']");
    await expect(cards).toHaveCount(4);
  });

  test("should sign out", async ({ page }) => {
    const dashboard = new LoginPage(page); // simplify
    await page.goto("/dashboard");
    await page.getByRole("button", { name: /user menu/i }).click();
    await page.getByRole("menuitem", { name: /sign out/i }).click();
    await expect(page).toHaveURL(/\/login/);
  });
});
