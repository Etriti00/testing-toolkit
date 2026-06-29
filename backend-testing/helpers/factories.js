// ─── Test Data Factories ──────────────────────────────────────────────────────
// Generate realistic test data for consistent testing

import { v4 as uuid } from "uuid";

export function createUser(overrides: Record<string, any> = {}) {
  const id = uuid();
  return {
    id,
    email: `user-${id.slice(0, 8)}@example.com`,
    username: `user_${id.slice(0, 8)}`,
    name: `Test User ${id.slice(0, 4)}`,
    role: "user",
    is_active: true,
    email_verified: true,
    created_at: new Date(),
    updated_at: new Date(),
    ...overrides,
  };
}

export function createAdmin(overrides: Record<string, any> = {}) {
  return createUser({
    role: "admin",
    is_superuser: true,
    ...overrides,
  });
}

export function createProduct(overrides: Record<string, any> = {}) {
  const id = uuid();
  return {
    id,
    name: `Product ${id.slice(0, 4)}`,
    description: "A test product for testing purposes",
    price_cents: 2900,
    currency: "usd",
    is_active: true,
    ...overrides,
  };
}

export function createSubscription(overrides: Record<string, any> = {}) {
  return {
    status: "active",
    current_period_start: new Date(),
    current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    cancel_at_period_end: false,
    ...overrides,
  };
}

// ─── API Client Helper ──────────────────────────────────────────────────────

export class ApiClient {
  private baseUrl: string;
  private token?: string;

  constructor(baseUrl: string = "http://localhost:8000") {
    this.baseUrl = baseUrl;
  }

  setToken(token: string) {
    this.token = token;
  }

  private headers(): Record<string, string> {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (this.token) h["Authorization"] = `Bearer ${this.token}`;
    return h;
  }

  async get(path: string) {
    const res = await fetch(`${this.baseUrl}${path}`, { headers: this.headers() });
    return { status: res.status, body: await res.json() };
  }

  async post(path: string, data: any) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(data),
    });
    return { status: res.status, body: await res.json() };
  }

  async patch(path: string, data: any) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "PATCH",
      headers: this.headers(),
      body: JSON.stringify(data),
    });
    return { status: res.status, body: await res.json() };
  }

  async delete(path: string) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "DELETE",
      headers: this.headers(),
    });
    return { status: res.status };
  }
}

// ─── Custom Assertions ───────────────────────────────────────────────────────

export function expectValidEmail(email: string) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error(`Expected valid email, got: ${email}`);
  }
}

export function expectValidUUID(uuid: string) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(uuid)) {
    throw new Error(`Expected valid UUID, got: ${uuid}`);
  }
}

export function expectPaginatedResponse(body: any) {
  expect(body).toHaveProperty("items");
  expect(body).toHaveProperty("total");
  expect(body).toHaveProperty("page");
  expect(body).toHaveProperty("per_page");
  expect(Array.isArray(body.items)).toBe(true);
}
