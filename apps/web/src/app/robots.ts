import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/core/seo/metadata';

/** Paths that should never appear in search results. robots.txt is advisory, not access control. */
const PRIVATE_PATHS = ['/api/', '/profile', '/users/', '/login', '/register'];

export default function robots(): MetadataRoute.Robots {
  // Production builds allow indexing (public pages only). Development builds block everything.
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    rules: isProduction
      ? [{ userAgent: '*', allow: '/', disallow: PRIVATE_PATHS }]
      : [{ userAgent: '*', disallow: '/' }],
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
