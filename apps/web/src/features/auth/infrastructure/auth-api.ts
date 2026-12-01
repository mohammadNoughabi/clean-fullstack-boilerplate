import type { AxiosInstance } from 'axios';
import type { ApiResponse } from '@/core/http/types';
import type { User } from '@/shared/types/user';
import type { AuthRepository } from '../application/auth-use-cases';

interface UserPayload {
  user: User;
}

/**
 * Axios adapter for the Express auth endpoints. The client is injected, so the same adapter
 * works with the browser client (hooks) and the request-scoped server client (Server Components).
 */
export function createAuthApi(client: AxiosInstance): AuthRepository {
  let inflightRefresh: Promise<void> | undefined;

  return {
    async login(input, signal) {
      const { data } = await client.post<ApiResponse<UserPayload>>('/api/auth/login', input, {
        signal,
      });
      return data.data.user;
    },

    async register(input, signal) {
      const { data } = await client.post<ApiResponse<UserPayload>>('/api/auth/register', input, {
        signal,
      });
      return data.data.user;
    },

    async logout() {
      await client.post('/api/auth/logout');
    },

    async me(signal) {
      const { data } = await client.get<ApiResponse<UserPayload>>('/api/users/me', { signal });
      return data.data.user;
    },

    /** Concurrent callers share one refresh request, so a rotated refresh token is never reused. */
    refresh() {
      inflightRefresh ??= client
        .post('/api/auth/refresh')
        .then(() => undefined)
        .finally(() => {
          inflightRefresh = undefined;
        });
      return inflightRefresh;
    },
  };
}
