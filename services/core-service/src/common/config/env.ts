/**
 * common/config/env.ts — validated configuration for core-service.
 * ----------------------------------------------------------------------------
 * Note it needs the SAME JWT_SECRET as auth-service (to verify tokens) but does
 * NOT need the token lifetimes — core-service only ever VERIFIES tokens, it
 * never issues them.
 */

import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

// Load the project's ONE .env file (repository root) into process.env.
// Path: src/common/config/ → src/common/ → src/ → core-service/ → services/ → repo root.
// No-op inside Docker, where the variables come from compose.yaml.
config({ path: fileURLToPath(new URL('../../../../../.env', import.meta.url)) });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CORE_SERVICE_PORT: z.coerce.number().default(4002),
  // Connection string for core_db (Prisma reads it via env("CORE_DATABASE_URL")).
  CORE_DATABASE_URL: z.string().url(),
  // Shared with auth-service so we can verify the tokens it signed.
  JWT_SECRET: z.string().min(10, 'JWT_SECRET is too short to be safe'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment configuration:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

/** Validated, fully-typed configuration. Import this, never process.env. */
export const env = {
  NODE_ENV: parsed.data.NODE_ENV,
  PORT: parsed.data.CORE_SERVICE_PORT,
  JWT_SECRET: parsed.data.JWT_SECRET,
};
