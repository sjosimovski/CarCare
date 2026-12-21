/**
 * vitest.config.ts
 * ----------------------------------------------------------------------------
 * Test configuration. We set the environment variables the service expects so
 * that importing common/config/env.ts during a test does not fail validation. These
 * are throwaway test values — never real secrets.
 */

import { defineConfig } from 'vitest/config';

// Set required env vars BEFORE any test module imports common/config/env.ts.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-value-1234567890';
process.env.AUTH_DATABASE_URL = 'postgresql://test:test@localhost:5432/test?schema=public';

export default defineConfig({
  test: {
    // All tests live in the tests/ folder, separate from the app code in src/.
    //   tests/unit/         → isolated tests with mocks (no database)
    //   tests/integration/  → (future) real HTTP + real database
    include: ['tests/**/*.test.ts'],
    // Node environment (no browser DOM needed for backend tests).
    environment: 'node',
    globals: true,
  },
});
