/**
 * middleware/validate.ts — validate req.body / req.query against a Zod schema.
 * (Same helper as auth-service, with an added variant for query strings.)
 */

import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { ValidationError } from '../errors/AppError.js';

/** Collapse Zod issues into a simple { field: message } map. */
function toFieldMap(issues: { path: (string | number)[]; message: string }[]): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.join('.') || '_';
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

/** Validate the JSON body. On success, req.body becomes the parsed data. */
export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      throw new ValidationError('Please fix the highlighted fields', toFieldMap(result.error.issues));
    }
    req.body = result.data;
    next();
  };
}

/**
 * Validate the query string (?page=2&vehicleId=...). The parsed, typed result
 * is stored on res.locals.query because req.query is read-only in Express 5.
 */
export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      throw new ValidationError('Invalid query parameters', toFieldMap(result.error.issues));
    }
    res.locals.query = result.data;
    next();
  };
}
