import type { NextRequest } from 'next/server';
import { getServerEnv } from '@/core/config/server-env';

/**
 * Same-origin proxy to the Express API. The browser calls /api/* on the Next.js origin, so cookies are
 * first-party (no cross-site cookie or CORS problems) and no backend address is exposed to the client.
 * Headers are forwarded from an allowlist only, never blindly.
 */
const FORWARDED_REQUEST_HEADERS = [
  'accept',
  'accept-language',
  'content-type',
  'cookie',
  'user-agent',
  'x-csrf-token',
  'x-request-id',
  'x-forwarded-for',
] as const;

const BODYLESS_METHODS = new Set(['GET', 'HEAD']);

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: NextRequest, context: RouteContext): Promise<Response> {
  const { path } = await context.params;
  const { API_SERVER_URL } = getServerEnv();

  const target = new URL(`/api/${path.map(encodeURIComponent).join('/')}`, API_SERVER_URL);
  target.search = request.nextUrl.search;

  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const body = BODYLESS_METHODS.has(request.method) ? undefined : await request.arrayBuffer();

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      body,
      redirect: 'manual',
      cache: 'no-store',
    });
  } catch {
    return Response.json(
      {
        success: false,
        message: 'The API server is unavailable.',
        code: 'UPSTREAM_UNAVAILABLE',
        errors: null,
      },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  const contentType = upstream.headers.get('content-type');
  if (contentType) responseHeaders.set('content-type', contentType);
  // Set-Cookie must be forwarded individually; joining cookies into one header breaks them.
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append('set-cookie', cookie);
  }

  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE };
