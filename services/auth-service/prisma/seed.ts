/**
 * prisma/seed.ts
 * ----------------------------------------------------------------------------
 * Seeds the auth database with a demo user so you can log in immediately after
 * `docker compose up`, without registering first.
 *
 * It is IDEMPOTENT: running it twice does not create duplicates (we `upsert`).
 * The demo user's UUID is fixed so the core-service seed can attach demo
 * vehicles to the SAME user id across the two separate databases.
 */

import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/index.js';

// Load the root .env (prisma/ → auth-service/ → services/ → repo root) so the
// client knows AUTH_DATABASE_URL. No-op in Docker (no .env file there).
config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)) });

const prisma = new PrismaClient();

// Must match DEMO_USER_ID in the core-service seed — that is how a vehicle in
// core_db is linked to this user in auth_db even though there is no FK.
const DEMO_USER_ID = '00000000-0000-0000-0000-000000000001';

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 12);

  await prisma.user.upsert({
    where: { id: DEMO_USER_ID },
    update: {}, // if it already exists, leave it as-is
    create: {
      id: DEMO_USER_ID,
      email: 'demo@carcare.dev',
      name: 'Demo Driver',
      passwordHash,
    },
  });

  console.log('✅ Seeded demo user: demo@carcare.dev / Password123!');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
