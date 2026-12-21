/**
 * lib/prisma.ts
 * ----------------------------------------------------------------------------
 * Creates ONE shared PrismaClient for the whole service.
 *
 * Prisma opens a pool of database connections. If we created a new client in
 * every file we would exhaust the database's connection limit. So we make a
 * single instance here and import it wherever we need database access.
 */

// Import from THIS service's own generated client (see prisma/schema.prisma
// `output`), not the shared @prisma/client, so the two services don't collide.
import { PrismaClient } from '../../generated/prisma/index.js';

/** The single database client used by every repository in this service. */
export const prisma = new PrismaClient({
  // Log queries only while developing — in production this would be noisy.
  log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
});
