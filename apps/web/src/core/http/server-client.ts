import 'server-only';
import axios, { type AxiosInstance } from 'axios';
import { getServerEnv } from '@/core/config/server-env';
import { normalizeError } from './normalize-error';

export interface ServerClientOptions {
  /** Pre-built Cookie header containing only the cookies the request is allowed to forward. */
  readonly cookieHeader?: string;
  /** CSRF token, required when calling state-changing endpoints from the server. */
  readonly csrfToken?: string;
  /** Client address chain from the incoming request (X-Forwarded-For). */
  readonly forwardedFor?: string;
}

/**
 * Creates a request-scoped API client for Server Components and Route Handlers.
 * A new instance per request means no authentication state is shared between users.
 */
export function createServerClient(options: ServerClientOptions = {}): AxiosInstance {
  const { API_SERVER_URL } = getServerEnv();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.cookieHeader) headers.cookie = options.cookieHeader;
  if (options.csrfToken) headers['X-CSRF-Token'] = options.csrfToken;
  if (options.forwardedFor) headers['X-Forwarded-For'] = options.forwardedFor;

  const client = axios.create({ baseURL: API_SERVER_URL, timeout: 10_000, headers });
  client.interceptors.response.use(
    (response) => response,
    (error: unknown) => Promise.reject(normalizeError(error)),
  );
  return client;
}
