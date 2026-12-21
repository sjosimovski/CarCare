/**
 * lib/password.ts
 * ----------------------------------------------------------------------------
 * Hashing and verifying passwords.
 *
 * We use bcrypt (via the pure-JavaScript `bcryptjs`, so there is no native
 * build step to fight with inside Docker). bcrypt is a SLOW, salted hash on
 * purpose: slowness is what makes brute-forcing stolen hashes impractical.
 *
 * Golden rules this file enforces:
 *   • We never store or log a raw password.
 *   • Comparing is done with bcrypt.compare, never `===`.
 */

import bcrypt from 'bcryptjs';

// "Cost factor": each +1 doubles the work. 12 is a good balance in 2026 —
// strong enough to slow attackers, fast enough not to lag logins.
const SALT_ROUNDS = 12;

/** Turn a raw password into a salted hash safe to store in the database. */
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

/**
 * Check a raw password against a stored hash.
 * Returns true only if they match. bcrypt.compare re-derives the hash using
 * the salt embedded in `hash`, so we don't need to store the salt separately.
 */
export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
