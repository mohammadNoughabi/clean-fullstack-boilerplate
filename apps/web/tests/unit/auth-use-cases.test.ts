import { describe, expect, it, vi } from 'vitest';
import { AppError } from '@/core/errors/app-error';
import { getCurrentUser, type AuthRepository } from '@/features/auth/application/auth-use-cases';
import type { User } from '@/shared/types/user';

const ADA: User = {
  id: '1',
  email: 'ada@example.com',
  name: 'Ada',
  role: 'regular',
  createdAt: '2026-01-01T00:00:00.000Z',
};
const unauthenticated = () =>
  new AppError({ kind: 'unauthenticated', code: 'UNAUTHORIZED', message: 'x', status: 401 });
const serverError = () =>
  new AppError({ kind: 'server', code: 'HTTP_500', message: 'x', status: 500 });

function repository(overrides: Partial<AuthRepository>): AuthRepository {
  return {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    me: vi.fn(),
    refresh: vi.fn(),
    ...overrides,
  };
}

describe('getCurrentUser', () => {
  it('returns the user when the session is valid', async () => {
    const repo = repository({ me: vi.fn().mockResolvedValue(ADA) });
    await expect(getCurrentUser(repo)).resolves.toEqual(ADA);
    expect(repo.refresh).not.toHaveBeenCalled();
  });

  it('refreshes an expired session once and retries', async () => {
    const me = vi.fn().mockRejectedValueOnce(unauthenticated()).mockResolvedValueOnce(ADA);
    const repo = repository({ me, refresh: vi.fn().mockResolvedValue(undefined) });

    await expect(getCurrentUser(repo)).resolves.toEqual(ADA);
    expect(repo.refresh).toHaveBeenCalledTimes(1);
    expect(me).toHaveBeenCalledTimes(2);
  });

  it('returns null when the refresh itself is rejected', async () => {
    const repo = repository({
      me: vi.fn().mockRejectedValue(unauthenticated()),
      refresh: vi.fn().mockRejectedValue(unauthenticated()),
    });
    await expect(getCurrentUser(repo)).resolves.toBeNull();
  });

  it('propagates server failures instead of pretending the user is signed out', async () => {
    const repo = repository({ me: vi.fn().mockRejectedValue(serverError()) });
    await expect(getCurrentUser(repo)).rejects.toBeInstanceOf(AppError);
    expect(repo.refresh).not.toHaveBeenCalled();
  });
});
