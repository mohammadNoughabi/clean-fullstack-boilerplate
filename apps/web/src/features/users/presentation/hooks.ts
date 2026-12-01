'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { browserClient } from '@/core/http/browser-client';
import { createUsersApi } from '../infrastructure/users-api';
import { getUser, listUsers } from '../application/user-use-cases';
import { userKeys, type UserListFilters } from './query-keys';

const usersRepository = createUsersApi(browserClient);

export function useUsers(filters: UserListFilters) {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: ({ signal }) => listUsers(usersRepository, filters, signal),
    // Keep the previous page visible while the next one loads, instead of flashing a skeleton.
    placeholderData: keepPreviousData,
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: ({ signal }) => getUser(usersRepository, id, signal),
  });
}
