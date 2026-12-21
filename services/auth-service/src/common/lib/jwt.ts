/**
 * lib/jwt.ts
 * ----------------------------------------------------------------------------
 * Creating and verifying JSON Web Tokens (JWTs).
 *
 * A JWT is a signed string that proves "the auth-service vouches that this is
 * user X". Because it is SIGNED with JWT_SECRET, any service that also knows
 * JWT_SECRET can verify it WITHOUT calling back to auth-service. That is the
 * whole trick that lets core-service authenticate requests on its own.
 *
 *   access token  — short-lived (15m). Sent on every API request.
 *   refresh token — long-lived (7d).  Used only to mint a new access token.
 */

import jwt from 'jsonwebtoken';
import type { JwtPayload } from '@carcare/shared';
import { env } from '../config/env.js';

// The TTL comes from config as a plain string ("15m"). jsonwebtoken's types
// expect a narrow template-literal type, so we cast the options object — the
// value is validated at startup, so this cast is safe.
function signWith(payload: JwtPayload, expiresIn: string): string {
  const options = { expiresIn } as jwt.SignOptions;
  return jwt.sign(payload, env.JWT_SECRET, options);
}

/** Sign a short-lived ACCESS token carrying the user's id + email. */
export function signAccessToken(payload: JwtPayload): string {
  return signWith(payload, env.JWT_ACCESS_TTL); // e.g. "15m"
}

/** Sign a long-lived REFRESH token (also carries the user id). */
export function signRefreshToken(payload: JwtPayload): string {
  return signWith(payload, env.JWT_REFRESH_TTL); // e.g. "7d"
}

/**
 * Verify a token's signature and expiry, returning its payload.
 * Throws if the token is invalid or expired — callers catch that and respond
 * with 401 Unauthorized.
 */
export function verifyToken(token: string): JwtPayload {
  // `jwt.verify` returns `string | object`; we know ours is our payload object.
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
}
