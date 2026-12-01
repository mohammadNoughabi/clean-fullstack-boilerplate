import { describe, expect, it, vi } from 'vitest';
import { getUser, listUsers } from '@/features/users/application/user-use-cases';
import { userKeys } from '@/features/users/presentation/query-keys';
import type { UserRepository } from '@/features/users/domain/user-repository';

describe('userKeys', () => {
  it('nests list keys under the users prefix so invalidation can target all user queries', () => {
    const key = userKeys.list({ page: 2, limit: 10 });
    expect(key.slice(0, userKeys.all.length)).toEqual(['users']);
    expect(key).toEqual(['users', 'list', { page: 2, limit: 10 }]);
  });

  it('gives each user its own detail key', () => {
    expect(userKeys.detail('abc')).toEqual(['users', 'detail', 'abc']);
    expect(userKeys.detail('abc')).not.toEqual(userKeys.detail('def'));
  });
});

describe('user use cases', () => {
  const repo: UserRepository = {
    list: vi.fn().mockResolvedValue({
      items: [],
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    }),
    getById: vi.fn().mockResolvedValue({
      id: '1',
      email: 'a@b.co',
      name: 'A',
      role: 'regular',
      createdAt: '2026-01-01T00:00:00.000Z',
    }),
  };

  it('passes pagination through to the repository', async () => {
    await listUsers(repo, { page: 3, limit: 20 });
    expect(repo.list).toHaveBeenCalledWith({ page: 3, limit: 20 }, undefined);
  });

  it('rejects a blank user id before making a request', async () => {
    await expect(getUser(repo, '   ')).rejects.toMatchObject({
      kind: 'validation',
      code: 'INVALID_ID',
    });
  });

  it('trims the id before requesting it', async () => {
    await getUser(repo, ' 42 ');
    expect(repo.getById).toHaveBeenCalledWith('42', undefined);
  });
});
