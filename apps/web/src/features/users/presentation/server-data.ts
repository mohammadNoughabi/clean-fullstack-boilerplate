import 'server-only';
import { ACCESS_COOKIE } from '@/core/http/forward-cookies';
import { getForwardedRequestContext } from '@/core/http/server-request';
import { createServerClient } from '@/core/http/server-client';
import { createUsersApi } from '../infrastructure/users-api';

/** Request-scoped users repository for Server Components. Forwards only the access cookie. */
export async function createServerUsersRepository() {
  const context = await getForwardedRequestContext([ACCESS_COOKIE]);
  return createUsersApi(createServerClient(context));
}
