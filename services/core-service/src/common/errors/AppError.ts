/**
 * errors/AppError.ts — see auth-service's copy for the full explanation.
 * ----------------------------------------------------------------------------
 * Each microservice keeps its own copy so it has zero runtime dependency on
 * another service's code. Throwing these lets the central error handler produce
 * the right HTTP status + stable error code.
 */

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

/** 400 — invalid input. */
export class ValidationError extends AppError {
  constructor(message: string, fields?: Record<string, string>) {
    super(400, 'VALIDATION_ERROR', message, fields);
  }
}

/** 401 — not authenticated. */
export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(401, 'UNAUTHORIZED', message);
  }
}

/**
 * 404 — not found. We ALSO use this when a resource exists but belongs to
 * another user: returning 404 (not 403) hides the very existence of other
 * people's data, so ids cannot be probed.
 */
export class NotFoundError extends AppError {
  constructor(what = 'Resource') {
    super(404, 'NOT_FOUND', `${what} not found`);
  }
}

/** 409 — conflict (e.g. a business-rule clash). */
export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, 'CONFLICT', message);
  }
}
