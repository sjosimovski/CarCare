/**
 * tests/unit/auth.service.test.ts
 * ----------------------------------------------------------------------------
 * UNIT tests for the auth service (src/modules/auth/auth.service.ts).
 *
 * A unit test checks ONE piece of code in isolation. Here the real repository
 * (the database layer) is replaced with fakes (mocks), so these tests run
 * without PostgreSQL and only check the service's business rules.
 *
 * Each test follows Arrange → Act → Assert.
 * Run with:  npm test
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from '../../src/modules/auth/auth.service.js';
import { authRepository } from '../../src/modules/auth/auth.repository.js';

// Replace the whole repository module with fake functions we control.
// (The path must point at the same file the service imports.)
vi.mock('../../src/modules/auth/auth.repository.js', () => ({
  authRepository: {
    findUserByEmail: vi.fn(),
    findUserById: vi.fn(),
    createUser: vi.fn(),
    createRefreshToken: vi.fn(),
    findRefreshToken: vi.fn(),
    deleteRefreshToken: vi.fn(),
    deleteAllRefreshTokensForUser: vi.fn(),
  },
}));

describe('authService.register', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects an email that already exists with a 409 conflict', async () => {
    // Arrange: pretend a user with this email already exists.
    vi.mocked(authRepository.findUserByEmail).mockResolvedValue({
      id: 'u1',
      email: 'taken@x.com',
      name: 'X',
      passwordHash: 'h',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Act + Assert: registering should throw with status 409.
    await expect(
      authService.register({ email: 'taken@x.com', password: 'Password123', name: 'New' }),
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it('creates a user and returns tokens when the email is free', async () => {
    vi.mocked(authRepository.findUserByEmail).mockResolvedValue(null);
    vi.mocked(authRepository.createUser).mockResolvedValue({
      id: 'u2',
      email: 'new@x.com',
      name: 'New',
      passwordHash: 'hashed',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.mocked(authRepository.createRefreshToken).mockResolvedValue({} as never);

    const result = await authService.register({
      email: 'new@x.com',
      password: 'Password123',
      name: 'New',
    });

    expect(result.user.email).toBe('new@x.com');
    expect(result.accessToken).toBeTypeOf('string');
    expect(result.refreshToken).toBeTypeOf('string');
    // The public user must NOT leak the password hash.
    expect(result.user).not.toHaveProperty('passwordHash');
  });
});
