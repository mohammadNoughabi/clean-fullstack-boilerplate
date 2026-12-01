import { publicEnv } from '@/core/config/public-env';
import { absoluteUrl } from './metadata';

/**
 * Serializes JSON-LD safely for a <script> tag. Escaping "<" prevents a value such as
 * "</script>" from closing the script element early.
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: publicEnv.NEXT_PUBLIC_SITE_NAME,
    url: absoluteUrl('/'),
    inLanguage: publicEnv.NEXT_PUBLIC_DEFAULT_LOCALE,
  };
}

export function organizationJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: publicEnv.NEXT_PUBLIC_SITE_NAME,
    url: absoluteUrl('/'),
  };
}

export interface BreadcrumbItem {
  readonly name: string;
  readonly path: string;
}

export function breadcrumbJsonLd(items: readonly BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export interface ImageObjectInput {
  readonly name: string;
  readonly contentUrl: string;
  readonly pageUrl: string;
  readonly width: number;
  readonly height: number;
  readonly description?: string;
}

/** ImageObject for image pages. Values must match what is visible on the page. */
export function imageObjectJsonLd(input: ImageObjectInput): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    name: input.name,
    contentUrl: input.contentUrl,
    url: input.pageUrl,
    width: input.width,
    height: input.height,
    ...(input.description ? { description: input.description } : {}),
  };
}
