import { NextResponse, type NextRequest } from 'next/server';
import { getServerEnv } from '@/core/config/server-env';
import { ACCESS_COOKIE, CSRF_COOKIE, REFRESH_COOKIE } from '@/core/http/forward-cookies';
import { safeInternalPath } from '@/core/utils/safe-redirect';

/**
 * Restores an expired session. Server Components cannot set cookies, so the refresh happens here:
 * the Express API rotates the refresh token, and the resulting Set-Cookie headers are passed back
 * to the browser before redirecting to the page the user wanted.
 */
export async function GET(request: NextRequest) {
  const { API_SERVER_URL } = getServerEnv();
  const nextPath = safeInternalPath(request.nextUrl.searchParams.get('next'), '/');
  const forwardedFor = request.headers.get('x-forwarded-for') ?? undefined;
  const setCookies: string[] = [];

  let csrfToken = request.cookies.get(CSRF_COOKIE)?.value;
  if (!csrfToken) {
    // Refresh is a state-changing call, so it needs a CSRF token even when none was issued yet.
    const csrfResponse = await fetch(new URL('/api/auth/csrf', API_SERVER_URL), {
      headers: forwardedFor ? { 'x-forwarded-for': forwardedFor } : undefined,
      cache: 'no-store',
    });
    setCookies.push(...csrfResponse.headers.getSetCookie());
    const body = (await csrfResponse.json().catch(() => null)) as {
      data?: { csrfToken?: string };
    } | null;
    csrfToken = body?.data?.csrfToken;
  }

  const refreshCookie = request.cookies.get(REFRESH_COOKIE)?.value;
  const cookieHeader = [
    refreshCookie ? `${REFRESH_COOKIE}=${refreshCookie}` : null,
    csrfToken ? `${CSRF_COOKIE}=${csrfToken}` : null,
  ]
    .filter(Boolean)
    .join('; ');

  let refreshResponse: Response;
  try {
    refreshResponse = await fetch(new URL('/api/auth/refresh', API_SERVER_URL), {
      method: 'POST',
      headers: {
        cookie: cookieHeader,
        'X-CSRF-Token': csrfToken ?? '',
        ...(forwardedFor ? { 'x-forwarded-for': forwardedFor } : {}),
      },
      cache: 'no-store',
    });
  } catch {
    return redirectTo('/login?error=unavailable');
  }

  if (!refreshResponse.ok) {
    const response = redirectTo(`/login?next=${encodeURIComponent(nextPath)}`);
    appendCookies(response, [...setCookies, ...expiredAuthCookies()]);
    return response;
  }

  setCookies.push(...refreshResponse.headers.getSetCookie());
  const response = redirectTo(nextPath);
  appendCookies(response, setCookies);
  return response;
}

/**
 * Relative Location headers. Absolute URLs are built from the server's bind address (for example 0.0.0.0
 * inside Docker), which the browser cannot reach. A relative path always resolves against the public origin.
 */
function redirectTo(path: string): NextResponse {
  return new NextResponse(null, { status: 303, headers: { Location: path } });
}

function appendCookies(response: NextResponse, cookies: string[]): void {
  for (const cookie of cookies) response.headers.append('set-cookie', cookie);
}

function expiredAuthCookies(): string[] {
  return [
    `${ACCESS_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`,
    `${REFRESH_COOKIE}=; Path=/api/auth; Max-Age=0; HttpOnly; SameSite=Lax`,
  ];
}
