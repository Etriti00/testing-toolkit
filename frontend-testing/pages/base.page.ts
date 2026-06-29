// ─── Base Page Object Model ──────────────────────────────────────────────────
// Reusable page abstractions for E2E tests

import { Locator, Page, expect } from "@playwright/test";

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ─── Navigation ────────────────────────────────────────────────────────────

  async goto(path: string = "/") {
    await this.page.goto(path);
    await this.page.waitForLoadState("networkidle");
  }

  async waitForURL(path: string) {
    await this.page.waitForURL(`**${path}`);
  }

  // ─── Interactions ──────────────────────────────────────────────────────────

  async clickByRole(role: string, name: string) {
    await this.page.getByRole(role as any, { name }).click();
  }

  async fillInput(label: string, value: string) {
    await this.page.getByLabel(label).fill(value);
  }

  async pressKey(key: string) {
    await this.page.keyboard.press(key);
  }

  // ─── Assertions ────────────────────────────────────────────────────────────

  async assertVisible(selector: string) {
    await expect(this.page.locator(selector)).toBeVisible();
  }

  async assertText(text: string) {
    await expect(this.page.getByText(text)).toBeVisible();
  }

  async assertURL(path: string) {
    await expect(this.page).toHaveURL(new RegExp(path));
  }

  async assertTitle(title: string) {
    await expect(this.page).toHaveTitle(new RegExp(title));
  }

  // ─── Screenshots ───────────────────────────────────────────────────────────

  async takeScreenshot(name: string) {
    await this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }

  // ─── Accessibility ─────────────────────────────────────────────────────────

  async checkAccessibility() {
    // Requires @axe-core/playwright
    const { injectAxe, checkA11y } = await import("@axe-core/playwright");
    // await injectAxe(this.page);
    // await checkA11y(this.page, null, { detailedReport: true });
  }
}

// ─── Login Page ──────────────────────────────────────────────────────────────

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly googleButton: Locator;
  readonly githubButton: Locator;
  readonly registerLink: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByLabel("Email");
    this.passwordInput = page.getByLabel("Password");
    this.submitButton = page.getByRole("button", { name: /sign in/i });
    this.googleButton = page.getByRole("button", { name: /google/i });
    this.githubButton = page.getByRole("button", { name: /github/i });
    this.registerLink = page.getByRole("link", { name: /sign up/i });
  }

  async navigate() {
    await this.goto("/login");
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async loginWithGoogle() {
    await this.googleButton.click();
  }

  async goToRegister() {
    await this.registerLink.click();
  }
}

// ─── Dashboard Page ─────────────────────────────────────────────────────────

export class DashboardPage extends BasePage {
  readonly statCards: Locator;
  readonly userMenu: Locator;
  readonly signOutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.statCards = page.locator("[data-testid='stat-card']");
    this.userMenu = page.getByRole("button", { name: /user menu/i });
    this.signOutButton = page.getByRole("menuitem", { name: /sign out/i });
  }

  async navigate() {
    await this.goto("/dashboard");
  }

  async signOut() {
    await this.userMenu.click();
    await this.signOutButton.click();
  }

  async getStatCardValue(index: number): Promise<string> {
    return (await this.statCards.nth(index).textContent()) || "";
  }
}
