import { QueryClient } from '@tanstack/react-query';
import { AppError } from '@/core/errors/app-error';

/** Errors that will not succeed on retry. */
const NON_RETRYABLE_KINDS = new Set([
  'unauthenticated',
  'forbidden',
  'not_found',
  'validation',
  'conflict',
  'cancelled',
]);

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (error instanceof AppError && NON_RETRYABLE_KINDS.has(error.kind)) return false;
          return failureCount < 2;
        },
      },
      mutations: { retry: false },
    },
  });
}
