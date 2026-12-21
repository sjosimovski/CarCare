/**
 * modules/auth/auth.service.ts
 * ----------------------------------------------------------------------------
 * The SERVICE layer: the business rules of authentication.
 *
 * It orchestrates the lib helpers (hashing, JWTs) and the repository (database)
 * but never touches HTTP (no req/res) and never touches Prisma directly. That
 * separation is what makes these functions easy to unit-test.
 */

import crypto from 'node:crypto';
import type { AuthResponse, LoginInput, PublicUser, RegisterInput } from '@carcare/shared';
import { hashPassword, verifyPassword } from '../../common/lib/password.js';
import { signAccessToken, signRefreshToken, verifyToken } from '../../common/lib/jwt.js';
import { ConflictError, UnauthorizedError } from '../../common/errors/AppError.js';
import { authRepository } from './auth.repository.js';

// Refresh tokens live 7 days; we store their expiry so we can reject stale ones.
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** Hash a refresh token before storing it (never store the raw token). */
function hashToken(token: string): string {
  // A fast SHA-256 is fine here (unlike passwords) because the token is already
  // a long random string — there is nothing to brute-force.
  return crypto.createHash('sha256').update(token).digest('hex');
}

/** Strip sensitive fields: turn a database User row into the public shape. */
function toPublicUser(user: { id: string; email: string; name: string; createdAt: Date }): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt.toISOString(),
  };
}

/**
 * Issue a fresh access + refresh token pair for a user and persist the refresh
 * token's hash. Shared by register, login and refresh.
 */
async function issueTokens(user: { id: string; email: string }): Promise<{ accessToken: string; refreshToken: string }> {
  const payload = { sub: user.id, email: user.email };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await authRepository.createRefreshToken({
    tokenHash: hashToken(refreshToken),
    userId: user.id,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  });

  return { accessToken, refreshToken };
}

export const authService = {
  /**
   * Register a brand-new account.
   * Fails with 409 if the email is already taken.
   */
  async register(input: RegisterInput): Promise<AuthResponse> {
    const existing = await authRepository.findUserByEmail(input.email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    // Hash the password BEFORE it ever reaches the database.
    const passwordHash = await hashPassword(input.password);
    const user = await authRepository.createUser({
      email: input.email,
      passwordHash,
      name: input.name,
    });

    const tokens = await issueTokens(user);
    return { user: toPublicUser(user), ...tokens };
  },

  /**
   * Log an existing user in.
   * IMPORTANT: we return the SAME error whether the email is unknown or the
   * password is wrong — revealing which one would let an attacker discover
   * valid emails.
   */
  async login(input: LoginInput): Promise<AuthResponse> {
    const user = await authRepository.findUserByEmail(input.email);
    // Even if the user is missing we still compare against a throwaway hash in
    // spirit; here we simply fail with the same message.
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const ok = await verifyPassword(input.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const tokens = await issueTokens(user);
    return { user: toPublicUser(user), ...tokens };
  },

  /**
   * Exchange a valid refresh token for a NEW access + refresh pair.
   * We "rotate" the refresh token: the old one is deleted and a new one issued,
   * so a stolen-and-reused token stops working after the first use.
   */
  async refresh(refreshToken: string): Promise<AuthResponse> {
    // 1. The signature + expiry must be valid.
    let payload;
    try {
      payload = verifyToken(refreshToken);
    } catch {
      throw new UnauthorizedError('Invalid or expired session');
    }

    // 2. It must also still exist in our store (not already used/revoked).
    const stored = await authRepository.findRefreshToken(hashToken(refreshToken));
    if (!stored) {
      throw new UnauthorizedError('Session no longer valid');
    }

    // 3. Rotate: delete the old token.
    await authRepository.deleteRefreshToken(stored.tokenHash);

    const user = await authRepository.findUserById(payload.sub);
    if (!user) throw new UnauthorizedError('Account no longer exists');

    const tokens = await issueTokens(user);
    return { user: toPublicUser(user), ...tokens };
  },

  /** Log out: revoke a single refresh token. */
  async logout(refreshToken: string): Promise<void> {
    await authRepository.deleteRefreshToken(hashToken(refreshToken));
  },

  /** Return the public profile for a verified user id (used by GET /me). */
  async getProfile(userId: string): Promise<PublicUser> {
    const user = await authRepository.findUserById(userId);
    if (!user) throw new UnauthorizedError('Account no longer exists');
    return toPublicUser(user);
  },
};
