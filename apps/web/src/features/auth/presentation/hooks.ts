'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { browserClient } from '@/core/http/browser-client';
import { userKeys } from '@/features/users/presentation/query-keys';
import { getCurrentUser, loginUser, logoutUser, registerUser } from '../application/auth-use-cases';
import { createAuthApi } from '../infrastructure/auth-api';
import type { LoginFormValues, RegisterFormValues } from '../domain/schemas';
import { authKeys } from './query-keys';

const authRepository = createAuthApi(browserClient);

/** Current user, or null when signed out. Kept fresh for a minute, then revalidated on demand. */
export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: ({ signal }) => getCurrentUser(authRepository, signal),
    staleTime: 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: LoginFormValues) => loginUser(authRepository, values),
    onSuccess: async (user) => {
      queryClient.setQueryData(authKeys.me(), user);
      // Data fetched while signed out (or as another user) must not leak into the new session.
      await queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (values: RegisterFormValues) => registerUser(authRepository, values),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => logoutUser(authRepository),
    // Clear local state even if the request fails: the user intends to be signed out.
    onSettled: () => {
      queryClient.setQueryData(authKeys.me(), null);
      queryClient.removeQueries({ queryKey: userKeys.all });
    },
  });
}
