/**
 * lib/apiClient.ts
 * ----------------------------------------------------------------------------
 * The ONE place that talks to the backend over HTTP. Every feature's api/ file
 * calls `api.get/post/put/del` here instead of using fetch directly, so that:
 *
 *   • the base URL is set once,
 *   • the access token is attached automatically,
 *   • a 401 triggers a single silent token-refresh + retry,
 *   • errors always arrive as a typed ApiError we can show as a toast.
 */

import type { ApiError } from '@carcare/shared';
import { tokenStore } from './tokenStore';

// In Docker we go through the gateway (same origin, so ''). In local dev the
// Vite proxy forwards /api, so '' works there too. VITE_API_BASE_URL can
// override it if you ever call a service directly.
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

/** Error thrown by the client, carrying the server's code + field messages. */
export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

/** Called when a refresh ultimately fails — the AuthProvider registers this to
 *  force a logout + redirect to the login page. */
let onAuthFailure: (() => void) | null = null;
export function setOnAuthFailure(fn: () => void) {
  onAuthFailure = fn;
}

/**
 * Try to get a new access token using the refresh token. Returns true on
 * success. Shared so concurrent 401s don't each start their own refresh.
 */
let refreshInFlight: Promise<boolean> | null = null;
async function refreshTokens(): Promise<boolean> {
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) return false;

  // Reuse an in-flight refresh if one is already happening.
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (res) => {
        if (!res.ok) return false;
        const data = (await res.json()) as { accessToken: string; refreshToken: string };
        tokenStore.set(data.accessToken, data.refreshToken);
        return true;
      })
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

/** Core request function used by all the verb helpers below. */
async function request<T>(method: string, path: string, body?: unknown, isRetry = false): Promise<T> {
  const accessToken = tokenStore.getAccess();

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      // Attach the token if we have one.
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  // 401 → the access token is missing/expired. Try ONE refresh + retry.
  if (res.status === 401 && !isRetry) {
    const refreshed = await refreshTokens();
    if (refreshed) return request<T>(method, path, body, true);
    // Refresh failed → log the user out.
    tokenStore.clear();
    onAuthFailure?.();
    throw new ApiRequestError(401, 'UNAUTHORIZED', 'Your session has expired. Please log in again.');
  }

  // 204 No Content (e.g. after DELETE) — nothing to parse.
  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const err = (data as ApiError | null)?.error;
    throw new ApiRequestError(
      res.status,
      err?.code ?? 'UNKNOWN',
      err?.message ?? 'Request failed',
      err?.fields,
    );
  }

  return data as T;
}

/** Thin, readable verb helpers used throughout the app. */
export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  del: <T>(path: string) => request<T>('DELETE', path),
};
