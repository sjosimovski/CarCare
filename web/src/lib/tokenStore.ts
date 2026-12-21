/**
 * lib/tokenStore.ts
 * ----------------------------------------------------------------------------
 * Holds the access + refresh tokens and persists them in localStorage so a
 * page refresh keeps you logged in.
 *
 * SECURITY NOTE (worth knowing): localStorage is readable by any JavaScript on
 * the page, so it is vulnerable to XSS. A hardened production app would keep
 * the refresh token in an httpOnly cookie instead. For this student prototype
 * we use localStorage because it is simple and transparent — and we call it out
 * here so the trade-off is understood, not hidden.
 */

const ACCESS_KEY = 'carcare-access-token';
const REFRESH_KEY = 'carcare-refresh-token';

export const tokenStore = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),

  /** Save a new token pair (after login / register / refresh). */
  set(accessToken: string, refreshToken: string) {
    localStorage.setItem(ACCESS_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
  },

  /** Wipe tokens (on logout or when a refresh finally fails). */
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};
