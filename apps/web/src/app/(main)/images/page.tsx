import type { Metadata } from 'next';
import { buildPageMetadata } from '@/core/seo/metadata';
import { parsePaginationQuery } from '@/core/utils/pagination';
import { ImageLibrary } from '@/features/images/presentation/components/image-library';

export const metadata: Metadata = buildPageMetadata({
  title: 'Image library',
  description: 'Upload and manage your images.',
  path: '/images',
  noIndex: true,
});

export default async function ImagesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; limit?: string }>;
}) {
  const { page, limit } = parsePaginationQuery(await searchParams);
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-12 md:px-8 md:py-16">
      <header className="flex flex-col gap-4">
        <h1>Image library</h1>
        <p className="max-w-2xl text-xl text-text-muted">
          Upload images, add alt text, and keep your library tidy.
        </p>
      </header>
      <ImageLibrary page={page} limit={limit} />
    </section>
  );
}
