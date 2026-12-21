/**
 * auth.schema.ts
 * ----------------------------------------------------------------------------
 * Validation rules for everything auth-related: registering and logging in.
 *
 * These schemas are the CONTRACT between the frontend form and the auth-service.
 * The React form validates against them before sending; the service validates
 * against them again on arrival. Never trust the client — always re-validate.
 */

import { z } from 'zod';

/**
 * A password strong enough to be worth hashing, but not so strict it annoys a
 * student grading the project. Minimum 8 chars with at least one letter and
 * one number.
 */
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

/** Body of POST /api/auth/register */
export const registerSchema = z.object({
  // trim() removes accidental leading/trailing spaces; toLowerCase() makes
  // "User@X.com" and "user@x.com" the same account.
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: passwordSchema,
  // A friendly display name shown in the top-right user menu.
  name: z.string().trim().min(2, 'Name is too short').max(60, 'Name is too long'),
});

/** Body of POST /api/auth/login */
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  // On login we only check the password is present — the strength rules were
  // already enforced at registration time.
  password: z.string().min(1, 'Password is required'),
});

/**
 * The public shape of a user (what the API returns). Note there is NO password
 * field here — the password hash never leaves the auth-service.
 */
export const publicUserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string(),
  createdAt: z.string(), // ISO date string
});

// --- Derived TypeScript types (use these everywhere instead of re-typing) ---
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type PublicUser = z.infer<typeof publicUserSchema>;

/** What a successful login/register returns to the client. */
export interface AuthResponse {
  user: PublicUser;
  /** Short-lived token the frontend sends on every request. */
  accessToken: string;
  /** Long-lived token used to obtain a new access token when it expires. */
  refreshToken: string;
}

/**
 * The data we pack INTO a JWT (its "payload"). core-service reads this straight
 * out of the verified token — that is how it knows who is making a request
 * without ever talking to auth-service.
 */
export interface JwtPayload {
  /** The user's id — becomes `req.user.id` after the token is verified. */
  sub: string;
  email: string;
}
