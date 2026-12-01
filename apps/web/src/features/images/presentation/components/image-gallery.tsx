'use client';

import Link from 'next/link';
import { AppImage } from '@/shared/components/ui/app-image';
import { Card, CardBody } from '@/shared/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/shared/components/ui/states';
import { Pagination } from '@/shared/components/ui/pagination';
import { Button } from '@/shared/components/ui/button';
import { buildPaginatedHref } from '@/core/utils/pagination';
import { formatDate } from '@/core/utils/format-date';
import { useCurrentUser } from '@/features/auth/presentation/hooks';
import { useDeleteImage, useImages } from '../hooks';
import { errorMessage } from '@/core/http/error-message';

export function ImageGallery({ page, limit }: { page: number; limit: number }) {
  const { data, error, isPending, refetch } = useImages({ page, limit });
  const { data: user } = useCurrentUser();
  const remove = useDeleteImage();

  if (isPending) return <LoadingState label="Loading images" />;
  if (error)
    return (
      <ErrorState
        title="Could not load images"
        description={errorMessage(error)}
        onRetry={() => void refetch()}
      />
    );
  if (data.items.length === 0) {
    return <EmptyState title="No images yet" description="Upload your first image above." />;
  }

  return (
    <div className="flex flex-col gap-8">
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Images">
        {data.items.map((image) => (
          <li key={image.id}>
            <Card>
              <CardBody className="flex flex-col gap-4">
                <Link href={`/images/${image.id}`} className="block">
                  <AppImage
                    src={image.url}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="h-auto w-full border-brutal bg-white"
                  />
                </Link>
                <div className="flex flex-col gap-1">
                  <p className="font-bold break-all">{image.originalName}</p>
                  <p className="text-sm text-text-muted">
                    {image.width} × {image.height} · {formatDate(image.createdAt)}
                  </p>
                </div>
                {user && (user.id === image.ownerId || user.role === 'admin') && (
                  <Button
                    variant="danger"
                    size="sm"
                    loading={remove.isPending && remove.variables === image.id}
                    onClick={() => {
                      if (window.confirm('Delete this image permanently?')) remove.mutate(image.id);
                    }}
                  >
                    Delete
                  </Button>
                )}
              </CardBody>
            </Card>
          </li>
        ))}
      </ul>
      <Pagination
        page={data.pagination.page}
        totalPages={data.pagination.totalPages}
        label="Image pages"
        buildHref={(target) => buildPaginatedHref('/images', target, limit)}
      />
    </div>
  );
}
