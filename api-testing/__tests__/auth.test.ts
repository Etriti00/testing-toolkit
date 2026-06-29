// ─── API Testing with Supertest ──────────────────────────────────────────────

import request from "supertest";
import { app } from "../../src/app";
import { db } from "../../src/database";

describe("Authentication API", () => {
  beforeEach(async () => {
    // Clean test database
    await db.truncate(["users"]);
  });

  describe("POST /api/v1/auth/register", () => {
    it("should register a new user", async () => {
      const response = await request(app)
        .post("/api/v1/auth/register")
        .send({
          email: "test@example.com",
          username: "testuser",
          password: "Test123!",
        })
        .expect(201);

      expect(response.body).toMatchObject({
        email: "test@example.com",
        username: "testuser",
      });
      expect(response.body).not.toHaveProperty("hashed_password");
    });

    it("should reject duplicate email", async () => {
      // Create first user
      await request(app).post("/api/v1/auth/register").send({
        email: "test@example.com",
        username: "testuser",
        password: "Test123!",
      });

      // Try duplicate
      const response = await request(app)
        .post("/api/v1/auth/register")
        .send({
          email: "test@example.com",
          username: "another",
          password: "Test123!",
        })
        .expect(409);

      expect(response.body.detail).toMatch(/already registered/i);
    });

    it("should validate password strength", async () => {
      const response = await request(app)
        .post("/api/v1/auth/register")
        .send({
          email: "test@example.com",
          username: "testuser",
          password: "weak",
        })
        .expect(422);

      expect(response.body.detail).toBeDefined();
    });
  });

  describe("POST /api/v1/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/v1/auth/register").send({
        email: "test@example.com",
        username: "testuser",
        password: "Test123!",
      });
    });

    it("should login with valid credentials", async () => {
      const response = await request(app)
        .post("/api/v1/auth/login")
        .send({
          email: "test@example.com",
          password: "Test123!",
        })
        .expect(200);

      expect(response.body).toHaveProperty("access_token");
      expect(response.body).toHaveProperty("refresh_token");
      expect(response.body.token_type).toBe("bearer");
    });

    it("should reject invalid password", async () => {
      const response = await request(app)
        .post("/api/v1/auth/login")
        .send({
          email: "test@example.com",
          password: "wrong-password",
        })
        .expect(401);
    });
  });

  describe("GET /api/v1/users/me", () => {
    let token: string;

    beforeEach(async () => {
      const login = await request(app).post("/api/v1/auth/login").send({
        email: "test@example.com",
        password: "Test123!",
      });
      token = login.body.access_token;
    });

    it("should return user profile with valid token", async () => {
      const response = await request(app)
        .get("/api/v1/users/me")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.email).toBe("test@example.com");
    });

    it("should reject invalid token", async () => {
      await request(app)
        .get("/api/v1/users/me")
        .set("Authorization", "Bearer invalid-token")
        .expect(401);
    });

    it("should reject missing token", async () => {
      await request(app).get("/api/v1/users/me").expect(401);
    });
  });
});
