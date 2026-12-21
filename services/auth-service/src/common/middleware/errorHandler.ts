/**
 * middleware/errorHandler.ts
 * ----------------------------------------------------------------------------
 * The SINGLE place that turns a thrown error into an HTTP response.
 *
 * Express recognises a middleware with FOUR arguments (err, req, res, next) as
 * an error handler. It is registered LAST, after all routes. Anything thrown in
 * a controller/service (including inside an async handler, thanks to the
 * asyncHandler wrapper) ends up here.
 *
 * Benefits: every error leaves the system in the one ApiError shape, secret
 * details (stack traces, SQL) never leak to the client, and controllers stay
 * free of try/catch boilerplate.
 */

import type { NextFunction, Request, Response } from 'express';
import type { ApiError } from '@carcare/shared';
import { AppError } from '../errors/AppError.js';
import { logger } from '../lib/logger.js';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint note: Express needs the 4th arg to recognise this as error mw,
  // even though we don't call it.
  _next: NextFunction,
): void {
  // 1. Our own, expected errors: respond with their status + code.
  if (err instanceof AppError) {
    const body: ApiError = {
      error: { code: err.code, message: err.message, fields: err.fields },
    };
    res.status(err.statusCode).json(body);
    return;
  }

  // 2. Anything else is an UNEXPECTED bug. Log the real details for us...
  logger.error('Unhandled error', {
    message: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : undefined,
  });

  // ...but tell the client only a generic message (never leak internals).
  const body: ApiError = {
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
  };
  res.status(500).json(body);
}

/**
 * Wrap an async route handler so any rejected promise is forwarded to the
 * error handler above. Without this, an async throw would crash the process
 * instead of becoming a clean 500.
 */
export function asyncHandler<T extends (req: Request, res: Response, next: NextFunction) => Promise<unknown>>(
  fn: T,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };
}
