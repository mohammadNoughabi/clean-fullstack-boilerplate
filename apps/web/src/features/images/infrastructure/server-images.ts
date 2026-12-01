import 'server-only';
import { createServerClient } from '@/core/http/server-client';
import { createImagesApi } from './images-api';
import { createDescriptionsApi } from '@/features/descriptions/infrastructure/descriptions-api';

/** Public, cookie-free reads for Server Components (image pages are public, so no session is forwarded). */
export function createPublicImagesRepository() {
  return createImagesApi(createServerClient());
}

export function createPublicDescriptionsRepository() {
  return createDescriptionsApi(createServerClient());
}
