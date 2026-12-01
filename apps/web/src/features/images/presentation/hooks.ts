'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { browserClient } from '@/core/http/browser-client';
import { createImagesApi } from '../infrastructure/images-api';
import {
  deleteImage,
  listImages,
  updateImage,
  uploadImage,
  type UploadImageInput,
} from '../application/image-use-cases';
import type { UpdateImageRequest } from '@app/contracts';
import { imageKeys } from './query-keys';

const repository = createImagesApi(browserClient);

export function useImages(filters: { page: number; limit: number }) {
  return useQuery({
    queryKey: imageKeys.list(filters),
    queryFn: ({ signal }) => listImages(repository, filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useUploadImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UploadImageInput) => uploadImage(repository, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: imageKeys.lists() }),
  });
}

export function useUpdateImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: UpdateImageRequest }) =>
      updateImage(repository, id, patch),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: imageKeys.all }),
  });
}

export function useDeleteImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteImage(repository, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: imageKeys.all }),
  });
}
