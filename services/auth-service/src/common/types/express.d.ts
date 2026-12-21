/**
 * types/express.d.ts
 * ----------------------------------------------------------------------------
 * TypeScript "declaration merging": we ADD our own fields to Express's Request
 * type so that `req.userId` is known to the compiler everywhere, after the
 * authenticate middleware sets it. Without this, TypeScript would complain that
 * `userId` does not exist on Request.
 */

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by authenticate middleware from the verified JWT. */
      userId?: string;
      userEmail?: string;
    }
  }
}

// This empty export turns the file into a module so the `declare global`
// augmentation is applied project-wide.
export {};
