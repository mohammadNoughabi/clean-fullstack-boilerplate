import { NextResponse, type NextRequest } from 'next/server';

/** Routes that need a signed-in user. The API still enforces authorization; this only improves UX. */
const PROTECTED_PATHS = ['/profile'];

/**
 * Optimistic route guard (Next.js 16 "proxy", formerly "middleware"). It checks that an access cookie
 * exists and otherwise hands the user to the session-refresh route, which decides between restoring
 * the session and sending them to login. Pages still verify the session with the API.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  if (isProtected && !request.cookies.has('access_token')) {
    // Middleware responses must carry an absolute URL. Its origin comes from the request's Host header
    const target = new URL('/api/auth/session-refresh', request.url);
    target.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(target);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/profile/:path*'],
};
