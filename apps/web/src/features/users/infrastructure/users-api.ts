import type { AxiosInstance } from 'axios';
import type { ApiPaginatedResponse, ApiResponse } from '@/core/http/types';
import type { PaginationQuery } from '@/core/utils/pagination';
import type { User } from '@/shared/types/user';
import type { UserPage, UserRepository } from '../domain/user-repository';

/** Axios adapter for GET /api/users and GET /api/users/:id on the Express API. */
export function createUsersApi(client: AxiosInstance): UserRepository {
  return {
    async list(query: PaginationQuery, signal?: AbortSignal): Promise<UserPage> {
      const { data } = await client.get<ApiPaginatedResponse<User>>('/api/users', {
        params: { page: query.page, limit: query.limit },
        signal,
      });
      return { items: data.data, pagination: data.pagination };
    },

    async getById(id: string, signal?: AbortSignal): Promise<User> {
      const { data } = await client.get<ApiResponse<{ user: User }>>(
        `/api/users/${encodeURIComponent(id)}`,
        {
          signal,
        },
      );
      return data.data.user;
    },
  };
}
