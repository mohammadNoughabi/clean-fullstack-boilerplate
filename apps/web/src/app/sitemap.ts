import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/core/seo/metadata';

/**
 * Public, indexable routes only. Private routes (profile, account, user details, auth) are excluded.
 * For large catalogs, replace this with generateSitemaps() and paginate the data source.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl('/'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}
