import { AppError } from '@/core/errors/app-error';
import type { PaginationQuery } from '@/core/utils/pagination';
import type { UserPage, UserRepository } from '../domain/user-repository';
import type { User } from '@/shared/types/user';

export function listUsers(
  repository: UserRepository,
  query: PaginationQuery,
  signal?: AbortSignal,
): Promise<UserPage> {
  return repository.list(query, signal);
}

/** Async so validation failures surface as rejected promises, like every other error in this layer. */
export async function getUser(
  repository: UserRepository,
  id: string,
  signal?: AbortSignal,
): Promise<User> {
  const trimmed = id.trim();
  if (trimmed.length === 0) {
    throw new AppError({
      kind: 'validation',
      code: 'INVALID_ID',
      message: 'A user id is required.',
    });
  }
  return repository.getById(trimmed, signal);
}
