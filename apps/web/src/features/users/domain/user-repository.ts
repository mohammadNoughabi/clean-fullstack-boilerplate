import type { PaginationQuery } from '@/core/utils/pagination';
import type { User } from '@/shared/types/user';

export interface UserPageInfo {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
  readonly hasNextPage: boolean;
  readonly hasPreviousPage: boolean;
}

export interface UserPage {
  readonly items: readonly User[];
  readonly pagination: UserPageInfo;
}

/** Port for user data. The domain never knows whether data comes from HTTP, a cache, or a fake. */
export interface UserRepository {
  list(query: PaginationQuery, signal?: AbortSignal): Promise<UserPage>;
  getById(id: string, signal?: AbortSignal): Promise<User>;
}
