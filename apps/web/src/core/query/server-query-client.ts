import 'server-only';
import { cache } from 'react';
import { makeQueryClient } from './query-client';

/**
 * One QueryClient per server request. React's cache() scopes it to the current render, so no
 * cached data is ever shared between users.
 */
export const getServerQueryClient = cache(makeQueryClient);
