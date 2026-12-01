import type { ImageDto, PaginationMeta, UpdateImageRequest } from '@app/contracts';

export interface ImagePage {
  readonly items: readonly ImageDto[];
  readonly pagination: PaginationMeta;
}

export interface UploadImageInput {
  readonly file: File;
  readonly alt: string;
  readonly caption: string;
}

/** Port for image data. */
export interface ImageRepository {
  upload(input: UploadImageInput): Promise<ImageDto>;
  list(query: { page: number; limit: number }, signal?: AbortSignal): Promise<ImagePage>;
  get(id: string, signal?: AbortSignal): Promise<ImageDto | null>;
  update(id: string, patch: UpdateImageRequest): Promise<ImageDto>;
  remove(id: string): Promise<void>;
}

export function uploadImage(
  repository: ImageRepository,
  input: UploadImageInput,
): Promise<ImageDto> {
  return repository.upload(input);
}

export function listImages(
  repository: ImageRepository,
  query: { page: number; limit: number },
  signal?: AbortSignal,
): Promise<ImagePage> {
  return repository.list(query, signal);
}

export function updateImage(
  repository: ImageRepository,
  id: string,
  patch: UpdateImageRequest,
): Promise<ImageDto> {
  return repository.update(id, patch);
}

export function deleteImage(repository: ImageRepository, id: string): Promise<void> {
  return repository.remove(id);
}
