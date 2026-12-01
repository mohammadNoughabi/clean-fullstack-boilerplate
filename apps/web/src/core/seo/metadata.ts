import type { Metadata } from 'next';
import { publicEnv } from '@/core/config/public-env';

export interface PageMetadataInput {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly noIndex?: boolean;
  readonly image?: string;
}

/** Absolute URL based on the configured public site URL. */
export function absoluteUrl(path: string): string {
  return new URL(path, publicEnv.NEXT_PUBLIC_SITE_URL).toString();
}

/** Page-level metadata with canonical URL, Open Graph, Twitter card, and robots directives. */
export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const url = absoluteUrl(input.path);
  const image = absoluteUrl(input.image ?? publicEnv.NEXT_PUBLIC_DEFAULT_OG_IMAGE);

  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    robots: input.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: publicEnv.NEXT_PUBLIC_SITE_NAME,
      locale: publicEnv.NEXT_PUBLIC_DEFAULT_LOCALE,
      type: 'website',
      images: [{ url: image, width: 1200, height: 630, alt: publicEnv.NEXT_PUBLIC_SITE_NAME }],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [image],
    },
  };
}
