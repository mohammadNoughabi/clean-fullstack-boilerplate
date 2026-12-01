import { AppError } from '@/core/errors/app-error';
import type { User } from '@/shared/types/user';
import type { LoginFormValues, RegisterFormValues } from '../domain/schemas';

/** Port the application layer depends on. Infrastructure provides the Axios implementation. */
export interface AuthRepository {
  login(input: { email: string; password: string }, signal?: AbortSignal): Promise<User>;
  register(
    input: { name: string; email: string; password: string },
    signal?: AbortSignal,
  ): Promise<User>;
  logout(): Promise<void>;
  me(signal?: AbortSignal): Promise<User>;
  refresh(): Promise<void>;
}

export function loginUser(repository: AuthRepository, values: LoginFormValues): Promise<User> {
  return repository.login({ email: values.email, password: values.password });
}

/** Confirmation fields and terms acceptance are UI concerns and never reach the API. */
export function registerUser(
  repository: AuthRepository,
  values: RegisterFormValues,
): Promise<User> {
  return repository.register({ name: values.name, email: values.email, password: values.password });
}

export function logoutUser(repository: AuthRepository): Promise<void> {
  return repository.logout();
}

export function isUnauthenticated(error: unknown): boolean {
  return error instanceof AppError && error.kind === 'unauthenticated';
}

/**
 * Resolves the signed-in user. An expired access token is refreshed once and the request retried.
 * Returns null when the session cannot be recovered; other failures (network, server) are rethrown.
 */
export async function getCurrentUser(
  repository: AuthRepository,
  signal?: AbortSignal,
): Promise<User | null> {
  try {
    return await repository.me(signal);
  } catch (error) {
    if (!isUnauthenticated(error)) throw error;
  }

  try {
    await repository.refresh();
  } catch (error) {
    if (isUnauthenticated(error)) return null;
    throw error;
  }

  try {
    return await repository.me(signal);
  } catch (error) {
    if (isUnauthenticated(error)) return null;
    throw error;
  }
}
