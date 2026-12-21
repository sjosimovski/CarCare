/**
 * lib/prisma.ts — single shared PrismaClient for core-service.
 * (Same pattern as auth-service: one client for the whole process.)
 */

// Import from THIS service's own generated client (see prisma/schema.prisma
// `output`), not the shared @prisma/client, so the two services don't collide.
import { PrismaClient } from '../../generated/prisma/index.js';

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
});
