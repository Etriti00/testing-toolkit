// ─── Jest Configuration (Backend) ────────────────────────────────────────────

module.exports = {
  // Test environment
  testEnvironment: "node",

  // File patterns
  roots: ["<rootDir>/__tests__"],
  testMatch: ["**/*.test.ts", "**/*.test.js"],

  // TypeScript
  transform: {
    "^.+\\.tsx?$": "ts-jest",
  },

  // Coverage
  collectCoverageFrom: [
    "src/**/*.{ts,js}",
    "!src/**/*.d.ts",
    "!src/**/index.ts",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "clover"],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },

  // Setup
  setupFilesAfterSetup: ["<rootDir>/helpers/setup.js"],
  globalTeardown: "<rootDir>/helpers/teardown.js",

  // Timers
  testTimeout: 10_000,

  // Parallel
  maxWorkers: "50%",

  // Mocks
  resetMocks: true,
  restoreMocks: true,
  clearMocks: true,
};
