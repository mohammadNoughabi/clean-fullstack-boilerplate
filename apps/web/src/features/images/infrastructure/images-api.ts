import type { AxiosInstance } from 'axios';
import type { ApiPaginatedResponse, ApiResponse } from '@/core/http/types';
import { isAppErrorKind } from '@/core/errors/app-error';
import type { ImageDto } from '@app/contracts';
import type { ImagePage, ImageRepository } from '../application/image-use-cases';

interface ImagePayload {
  image: ImageDto;
}

/** Axios adapter for the images endpoints. Uploads are multipart; the browser client adds the CSRF header. */
export function createImagesApi(client: AxiosInstance): ImageRepository {
  return {
    async upload({ file, alt, caption }) {
      const form = new FormData();
      form.append('file', file);
      if (alt) form.append('alt', alt);
      if (caption) form.append('caption', caption);
      const { data } = await client.post<ApiResponse<ImagePayload>>('/api/images', form);
      return data.data.image;
    },

    async list(query, signal): Promise<ImagePage> {
      const { data } = await client.get<ApiPaginatedResponse<ImageDto>>('/api/images', {
        params: { page: query.page, limit: query.limit },
        signal,
      });
      return { items: data.data, pagination: data.pagination };
    },

    async get(id, signal) {
      try {
        const { data } = await client.get<ApiResponse<ImagePayload>>(
          `/api/images/${encodeURIComponent(id)}`,
          { signal },
        );
        return data.data.image;
      } catch (error) {
        if (isAppErrorKind(error, 'not_found')) return null;
        throw error;
      }
    },

    async update(id, patch) {
      const { data } = await client.patch<ApiResponse<ImagePayload>>(
        `/api/images/${encodeURIComponent(id)}`,
        patch,
      );
      return data.data.image;
    },

    async remove(id) {
      await client.delete(`/api/images/${encodeURIComponent(id)}`);
    },
  };
}
