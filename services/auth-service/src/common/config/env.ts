/**
 * common/config/env.ts
 * ----------------------------------------------------------------------------
 * Reads and VALIDATES environment variables ONCE, at startup.
 *
 * Why validate? If (say) JWT_SECRET is missing, we want the service to crash
 * immediately with a clear message — not to boot up and then mysteriously fail
 * on the first login. "Fail fast, fail loud."
 *
 * Everywhere else in the code imports the typed `env` object from here instead
 * of reading `process.env` directly, so values are guaranteed present + typed.
 */

import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

// Load the project's ONE .env file (at the repository root) into process.env.
// Path: src/common/config/ → src/common/ → src/ → auth-service/ → services/ → repo root.
// Inside Docker there is no .env file (variables come from compose.yaml),
// so this silently does nothing there.
config({ path: fileURLToPath(new URL('../../../../../.env', import.meta.url)) });

const envSchema = z.object({
  // 'development' while coding, 'production' inside Docker.
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // The port this service listens on. z.coerce turns the string "4001" into 4001.
  AUTH_SERVICE_PORT: z.coerce.number().default(4001),

  // PostgreSQL connection string for auth_db (Prisma reads this one too —
  // see `url = env("AUTH_DATABASE_URL")` in prisma/schema.prisma).
  AUTH_DATABASE_URL: z.string().url(),

  // Secret used to SIGN JWTs. core-service uses the same value to VERIFY them.
  JWT_SECRET: z.string().min(10, 'JWT_SECRET is too short to be safe'),

  // Token lifetimes, expressed the way jsonwebtoken understands ("15m", "7d").
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL: z.string().default('7d'),
});

// Parse now. If anything is wrong, Zod throws and the process exits — exactly
// what we want at boot time.
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Pretty-print which variables are wrong, then stop the process.
  console.error('❌ Invalid environment configuration:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

/** Validated, fully-typed configuration. Import this, never process.env. */
export const env = {
  NODE_ENV: parsed.data.NODE_ENV,
  PORT: parsed.data.AUTH_SERVICE_PORT,
  JWT_SECRET: parsed.data.JWT_SECRET,
  JWT_ACCESS_TTL: parsed.data.JWT_ACCESS_TTL,
  JWT_REFRESH_TTL: parsed.data.JWT_REFRESH_TTL,
};
