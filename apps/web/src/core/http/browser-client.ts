import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { publicEnv } from '@/core/config/public-env';
import { normalizeError } from './normalize-error';
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME, readBrowserCookie } from './csrf';
import type { ApiResponse } from './types';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Single in-flight CSRF bootstrap, so parallel mutations do not each request a token. */
let csrfBootstrap: Promise<string> | undefined;

async function ensureCsrfToken(client: AxiosInstance): Promise<string> {
  const existing = readBrowserCookie(CSRF_COOKIE_NAME);
  if (existing) return existing;

  csrfBootstrap ??= client
    .get<ApiResponse<{ csrfToken: string }>>('/api/auth/csrf')
    .then((response) => response.data.data.csrfToken)
    .finally(() => {
      csrfBootstrap = undefined;
    });
  return csrfBootstrap;
}

function createBrowserClient(): AxiosInstance {
  const client = axios.create({
    // Empty base URL means same-origin: requests go to the Next.js proxy at /api/*.
    baseURL: publicEnv.NEXT_PUBLIC_API_URL || undefined,
    timeout: 15_000,
    withCredentials: true,
    headers: { Accept: 'application/json' },
  });

  client.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
    const method = (config.method ?? 'get').toUpperCase();
    if (!SAFE_METHODS.has(method)) {
      config.headers.set(CSRF_HEADER_NAME, await ensureCsrfToken(client));
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error: unknown) => Promise.reject(normalizeError(error)),
  );

  return client;
}

/** Client-side API client. Use only in Client Components, hooks, and event handlers. */
export const browserClient: AxiosInstance = createBrowserClient();
