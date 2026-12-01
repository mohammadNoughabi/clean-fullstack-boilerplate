'use client';

import Link from 'next/link';
import { useCurrentUser } from '@/features/auth/presentation/hooks';
import { LoadingState, ErrorState } from '@/shared/components/ui/states';
import { Alert } from '@/shared/components/ui/alert';
import { ImageUploader } from './image-uploader';
import { ImageGallery } from './image-gallery';

/** Signed-in members upload and manage images. Visitors see a short explanation instead. */
export function ImageLibrary({ page, limit }: { page: number; limit: number }) {
  const { data: user, isPending, isError } = useCurrentUser();

  if (isPending) return <LoadingState label="Checking your session" />;
  if (isError)
    return (
      <ErrorState
        title="Could not check your session"
        description="Please try again in a moment."
      />
    );
  if (!user) {
    return (
      <Alert variant="info" title="Log in to manage images">
        <Link href="/login?next=/images" className="font-bold underline">
          Log in
        </Link>{' '}
        to upload and manage your images. Published images are visible to everyone.
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-12">
      <ImageUploader />
      <ImageGallery page={page} limit={limit} />
    </div>
  );
}
