/**
 * middleware/authenticate.ts
 * ----------------------------------------------------------------------------
 * The gatekeeper for EVERY core-service route. It verifies the JWT that
 * auth-service issued (using the shared secret) and attaches req.userId.
 *
 * Because every vehicle/service/dashboard query is then filtered by that
 * req.userId, this one middleware is what guarantees users only ever see their
 * own data.
 */

import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../lib/jwt.js';
import { UnauthorizedError } from '../errors/AppError.js';

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or malformed Authorization header');
  }

  const token = header.slice('Bearer '.length);
  try {
    const payload = verifyToken(token);
    req.userId = payload.sub; // trusted: the signature proved who this is
    req.userEmail = payload.email;
    next();
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}
