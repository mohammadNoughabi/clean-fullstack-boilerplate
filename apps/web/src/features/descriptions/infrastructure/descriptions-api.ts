import type { AxiosInstance } from 'axios';
import type { DescriptionDto } from '@app/contracts';
import { isAppErrorKind } from '@/core/errors/app-error';
import type { ApiResponse } from '@/core/http/types';
import type { DescriptionRepository } from '../application/description-use-cases';
import type { DescriptionTarget } from '../domain/description';

interface DescriptionPayload {
  description: DescriptionDto;
}

function pathFor(target: DescriptionTarget): string {
  return `/api/descriptions/${encodeURIComponent(target.targetType)}/${encodeURIComponent(target.targetId)}`;
}

/** Axios adapter for the descriptions endpoints. The client is injected: browser or request-scoped server client. */
export function createDescriptionsApi(client: AxiosInstance): DescriptionRepository {
  return {
    async get(target, signal) {
      try {
        const { data } = await client.get<ApiResponse<DescriptionPayload>>(pathFor(target), {
          signal,
        });
        return data.data.description;
      } catch (error) {
        if (isAppErrorKind(error, 'not_found')) return null;
        throw error;
      }
    },

    async save(target, doc) {
      const { data } = await client.put<ApiResponse<DescriptionPayload>>(pathFor(target), { doc });
      return data.data.description;
    },

    async remove(target) {
      await client.delete(pathFor(target));
    },
  };
}
