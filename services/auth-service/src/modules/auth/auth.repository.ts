/**
 * modules/auth/auth.repository.ts
 * ----------------------------------------------------------------------------
 * The REPOSITORY layer: the ONLY place that touches the database (Prisma).
 *
 * Why isolate it? The service layer above can be read and unit-tested without
 * knowing SQL/Prisma, and if we ever changed databases we'd only rewrite this
 * file. Each method does one small data operation and nothing else — no
 * business rules, no HTTP.
 */

import { prisma } from '../../common/lib/prisma.js';

export const authRepository = {
  /** Find a user by email, or null if none. Used during login + register. */
  findUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  /** Find a user by id. */
  findUserById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  /** Insert a new user. Receives an ALREADY-HASHED password. */
  createUser(data: { email: string; passwordHash: string; name: string }) {
    return prisma.user.create({ data });
  },

  /** Store a refresh token (its hash) so we can validate/revoke it later. */
  createRefreshToken(data: { tokenHash: string; userId: string; expiresAt: Date }) {
    return prisma.refreshToken.create({ data });
  },

  /** Look up a stored refresh token by its hash. */
  findRefreshToken(tokenHash: string) {
    return prisma.refreshToken.findUnique({ where: { tokenHash } });
  },

  /** Delete one refresh token (used during "refresh" to rotate it). */
  deleteRefreshToken(tokenHash: string) {
    // deleteMany (not delete) so it does not throw if the row is already gone.
    return prisma.refreshToken.deleteMany({ where: { tokenHash } });
  },

  /** Delete ALL of a user's refresh tokens (used on logout-everywhere). */
  deleteAllRefreshTokensForUser(userId: string) {
    return prisma.refreshToken.deleteMany({ where: { userId } });
  },
};
