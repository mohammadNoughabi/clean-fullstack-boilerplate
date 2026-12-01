'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { DescriptionDto, TiptapDoc } from '@app/contracts';
import { browserClient } from '@/core/http/browser-client';
import { createDescriptionsApi } from '../infrastructure/descriptions-api';
import {
  deleteDescription,
  getDescription,
  saveDescription,
} from '../application/description-use-cases';
import type { DescriptionTarget } from '../domain/description';
import { descriptionKeys } from './query-keys';

const repository = createDescriptionsApi(browserClient);

export function useDescription(target: DescriptionTarget, initialData?: DescriptionDto | null) {
  return useQuery({
    queryKey: descriptionKeys.detail(target),
    queryFn: ({ signal }) => getDescription(repository, target, signal),
    initialData,
  });
}

export function useSaveDescription(target: DescriptionTarget) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (doc: TiptapDoc) => saveDescription(repository, target, doc),
    onSuccess: (description) => {
      queryClient.setQueryData(descriptionKeys.detail(target), description);
    },
  });
}

export function useDeleteDescription(target: DescriptionTarget) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => deleteDescription(repository, target),
    onSuccess: () => {
      queryClient.setQueryData(descriptionKeys.detail(target), null);
    },
  });
}
