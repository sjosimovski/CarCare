/**
 * vitest.config.ts — test env for core-service (same idea as auth-service).
 */

import { defineConfig } from 'vitest/config';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-value-1234567890';
process.env.CORE_DATABASE_URL = 'postgresql://test:test@localhost:5432/test?schema=public';

export default defineConfig({
  test: {
    // All tests live in tests/ (unit/ now, integration/ later), not in src/.
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    globals: true,
  },
});
