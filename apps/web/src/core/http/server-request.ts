import 'server-only';
import { cookies, headers } from 'next/headers';
import { buildCookieHeader } from './forward-cookies';

export interface ForwardedRequestContext {
  /** Only the allowlisted cookies of the incoming request. */
  readonly cookieHeader?: string;
  /** The X-Forwarded-For chain set by the proxy or ingress in front, so API rate limiting sees the real client address. */
  readonly forwardedFor?: string;
}

/**
 * Collects what a server-side API call may forward from the incoming browser request.
 * Nothing else from the request is copied.
 */
export async function getForwardedRequestContext(
  allowedCookies: readonly string[],
): Promise<ForwardedRequestContext> {
  const jar = await cookies();
  const incoming = await headers();
  const forwardedFor = incoming.get('x-forwarded-for') ?? undefined;
  return {
    cookieHeader: buildCookieHeader(jar.getAll(), allowedCookies),
    forwardedFor,
  };
}
