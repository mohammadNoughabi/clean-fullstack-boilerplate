/** Cookies a server-side request may forward to the API. Everything else is dropped. */
export const ACCESS_COOKIE = 'access_token';
export const REFRESH_COOKIE = 'refresh_token';
export const CSRF_COOKIE = 'csrf_token';

export interface CookieLike {
  readonly name: string;
  readonly value: string;
}

/** Builds a Cookie header from an allowlist. Returns undefined when nothing matches. */
export function buildCookieHeader(
  cookies: Iterable<CookieLike>,
  allowed: readonly string[],
): string | undefined {
  const parts: string[] = [];
  for (const cookie of cookies) {
    if (allowed.includes(cookie.name)) parts.push(`${cookie.name}=${cookie.value}`);
  }
  return parts.length > 0 ? parts.join('; ') : undefined;
}
