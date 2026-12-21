/**
 * lib/jwt.ts — token VERIFICATION only.
 * ----------------------------------------------------------------------------
 * This is the heart of how microservices authenticate without talking to each
 * other. auth-service SIGNED a token with JWT_SECRET; here we VERIFY it with
 * the same secret. If the signature checks out and it hasn't expired, we trust
 * the user id inside it. No network call to auth-service is ever made.
 *
 * core-service deliberately has NO signAccessToken function — it can never
 * mint a token, only read one.
 */

import jwt from 'jsonwebtoken';
import type { JwtPayload } from '@carcare/shared';
import { env } from '../config/env.js';

/** Verify signature + expiry and return the payload, or throw if invalid. */
export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
}
