/**
 * features/auth/auth.api.ts
 * ----------------------------------------------------------------------------
 * Typed wrappers around the auth endpoints. These are the only functions that
 * know the auth URLs; the rest of the app calls these.
 */

import type { AuthResponse, LoginInput, PublicUser, RegisterInput } from '@carcare/shared';
import { api } from '../../lib/apiClient';

export const authApi = {
  register: (input: RegisterInput) => api.post<AuthResponse>('/api/auth/register', input),
  login: (input: LoginInput) => api.post<AuthResponse>('/api/auth/login', input),
  logout: (refreshToken: string) => api.post<void>('/api/auth/logout', { refreshToken }),
  /** Fetch the current user using the stored access token. */
  me: () => api.get<{ user: PublicUser }>('/api/auth/me'),
};
