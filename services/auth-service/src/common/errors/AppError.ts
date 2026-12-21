/**
 * errors/AppError.ts
 * ----------------------------------------------------------------------------
 * Our own error type for EXPECTED, handle-able problems (bad input, wrong
 * password, not found...). Throwing one of these anywhere in a service lets the
 * central error handler turn it into the right HTTP status + JSON body.
 *
 * This is cleaner than returning `{ error }` tuples everywhere: business code
 * just `throw new NotFoundError('Vehicle')` and forgets about HTTP details.
 */

/** A known error with an HTTP status and a stable machine code. */
export class AppError extends Error {
  constructor(
    /** HTTP status to send, e.g. 404. */
    public readonly statusCode: number,
    /** Stable code the frontend can switch on, e.g. 'NOT_FOUND'. */
    public readonly code: string,
    /** Human-readable message safe to show the user. */
    message: string,
    /** Optional per-field validation messages. */
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

// --- Convenience subclasses for the errors we throw most often ---

/** 400 — the request body/params failed validation. */
export class ValidationError extends AppError {
  constructor(message: string, fields?: Record<string, string>) {
    super(400, 'VALIDATION_ERROR', message, fields);
  }
}

/** 401 — not logged in, or token/password invalid. */
export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(401, 'UNAUTHORIZED', message);
  }
}

/** 404 — the requested thing does not exist (or isn't yours — see note). */
export class NotFoundError extends AppError {
  constructor(what = 'Resource') {
    super(404, 'NOT_FOUND', `${what} not found`);
  }
}

/** 409 — a conflict, e.g. registering an email that already exists. */
export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, 'CONFLICT', message);
  }
}
