/**
 * middleware/errorHandler.ts — single error-to-HTTP translator for core-service.
 * (Same design as auth-service's; see that file for the full commentary.)
 */

import type { NextFunction, Request, Response } from 'express';
import type { ApiError } from '@carcare/shared';
import { AppError } from '../errors/AppError.js';
import { logger } from '../lib/logger.js';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    const body: ApiError = { error: { code: err.code, message: err.message, fields: err.fields } };
    res.status(err.statusCode).json(body);
    return;
  }

  logger.error('Unhandled error', {
    message: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : undefined,
  });

  const body: ApiError = { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } };
  res.status(500).json(body);
}

/** Forward async errors to the handler above (so controllers need no try/catch). */
export function asyncHandler<T extends (req: Request, res: Response, next: NextFunction) => Promise<unknown>>(fn: T) {
  return (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };
}
