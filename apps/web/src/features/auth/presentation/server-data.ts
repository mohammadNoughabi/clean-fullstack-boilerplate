import 'server-only';
import { ACCESS_COOKIE } from '@/core/http/forward-cookies';
import { getForwardedRequestContext } from '@/core/http/server-request';
import { createServerClient } from '@/core/http/server-client';
import { createAuthApi } from '../infrastructure/auth-api';

/** Request-scoped auth repository for Server Components. Forwards only the access cookie. */
export async function createServerAuthRepository() {
  const context = await getForwardedRequestContext([ACCESS_COOKIE]);
  return createAuthApi(createServerClient(context));
}
