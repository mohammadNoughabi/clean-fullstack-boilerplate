import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import type { Metadata } from 'next';
import { buildPageMetadata, absoluteUrl } from '@/core/seo/metadata';
import { excerpt } from '@/core/utils/excerpt';
import { imageObjectJsonLd, serializeJsonLd } from '@/core/seo/json-ld';
import { AppImage } from '@/shared/components/ui/app-image';
import {
  createPublicDescriptionsRepository,
  createPublicImagesRepository,
} from '@/features/images/infrastructure/server-images';
import { imageDescriptionTarget } from '@/features/descriptions/domain/description';
import { getDescription } from '@/features/descriptions/application/description-use-cases';
import { DescriptionView } from '@/features/descriptions/presentation/components/description-view';
import { DescriptionSection } from '@/features/descriptions/presentation/components/description-section';

type Params = Promise<{ id: string }>;

/** Cached per request, so generateMetadata and the page share one set of API calls. */
const loadImagePage = cache(async (id: string) => {
  const images = createPublicImagesRepository();
  const descriptions = createPublicDescriptionsRepository();
  const [image, description] = await Promise.all([
    images.get(id),
    getDescription(descriptions, imageDescriptionTarget(id)),
  ]);
  return { image, description };
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const { image, description } = await loadImagePage(id);
  if (!image) {
    return buildPageMetadata({
      title: 'Image not found',
      description: 'This image does not exist.',
      path: `/images/${id}`,
      noIndex: true,
    });
  }
  const summary = description?.plainText || image.caption || image.alt || 'Image';
  return buildPageMetadata({
    title: image.alt || image.originalName,
    description: excerpt(summary, 160),
    path: `/images/${image.id}`,
    image: image.url,
  });
}

export default async function ImageDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const { image, description } = await loadImagePage(id);
  if (!image) notFound();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            imageObjectJsonLd({
              name: image.alt || image.originalName,
              contentUrl: absoluteUrl(image.url),
              pageUrl: absoluteUrl(`/images/${image.id}`),
              width: image.width,
              height: image.height,
              description: description?.plainText || image.caption || undefined,
            }),
          ),
        }}
      />
      <article className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-5 py-12 md:px-8 md:py-16">
        <nav aria-label="Breadcrumb" className="text-sm font-bold">
          <Link href="/images" className="underline underline-offset-4">
            Image library
          </Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{image.originalName}</span>
        </nav>

        <AppImage
          src={image.url}
          alt={image.alt}
          width={image.width}
          height={image.height}
          priority
          sizes="(min-width: 896px) 896px, 100vw"
          className="h-auto w-full border-brutal bg-white shadow-brutal"
        />

        {image.caption && <p className="text-xl text-text-muted">{image.caption}</p>}

        <section aria-labelledby="description-heading" className="flex flex-col gap-6">
          <h2 id="description-heading" className="text-3xl">
            Description
          </h2>
          {description ? (
            <DescriptionView doc={description.doc} />
          ) : (
            <p className="text-text-muted">No description yet.</p>
          )}
          <DescriptionSection
            target={imageDescriptionTarget(image.id)}
            label={`Description of ${image.alt || image.originalName}`}
            initial={description}
          />
        </section>
      </article>
    </>
  );
}
