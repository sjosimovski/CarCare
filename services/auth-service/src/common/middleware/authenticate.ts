/**
 * middleware/authenticate.ts
 * ----------------------------------------------------------------------------
 * Protects routes that require a logged-in user (here: GET /me).
 *
 * It reads the "Authorization: Bearer <token>" header, verifies the access
 * token, and attaches the user's id to the request as req.userId. If anything
 * is wrong it throws Unauthorized (→ 401).
 *
 * NOTE: core-service has its OWN copy of this logic. That duplication is
 * intentional in a microservices setup — each service verifies tokens
 * independently and shares nothing but the JWT_SECRET.
 */

import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../lib/jwt.js';
import { UnauthorizedError } from '../errors/AppError.js';

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;

  // Must look like "Bearer eyJhbGciOi..."
  if (!header?.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or malformed Authorization header');
  }

  const token = header.slice('Bearer '.length);

  try {
    const payload = verifyToken(token);
    // Hand the user's id to the rest of the request pipeline.
    req.userId = payload.sub;
    req.userEmail = payload.email;
    next();
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}
