/**
 * middleware/validate.ts
 * ----------------------------------------------------------------------------
 * A reusable Express middleware that validates the request body against a Zod
 * schema BEFORE the controller runs.
 *
 * Usage:   router.post('/login', validate(loginSchema), controller.login)
 *
 * If validation passes, the (cleaned, typed) data replaces req.body and the
 * controller can trust it completely. If it fails, we throw a ValidationError
 * with per-field messages that the frontend shows next to each input.
 */

import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { ValidationError } from '../errors/AppError.js';

export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      // Turn Zod's error list into a simple { fieldName: message } map.
      const fields: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || '_';
        // Keep the first message per field (usually the most relevant).
        if (!fields[key]) fields[key] = issue.message;
      }
      throw new ValidationError('Please fix the highlighted fields', fields);
    }

    // Replace the raw body with the parsed + sanitised data (emails lower-cased,
    // strings trimmed, numbers coerced) so the controller gets clean input.
    req.body = result.data;
    next();
  };
}
