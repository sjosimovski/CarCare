/**
 * types/express.d.ts — add req.userId / req.userEmail to Express's Request type.
 * (Same declaration-merging trick as auth-service; see that file.)
 */

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
      userEmail?: string;
    }
  }
}

export {};
