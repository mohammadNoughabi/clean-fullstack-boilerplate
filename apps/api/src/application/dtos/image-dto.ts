import type { ImageDto } from '@app/contracts';
import type { Image } from '@domain/entities/image.js';

export function imageUrl(id: string): string {
  return `/api/images/${id}/file`;
}

export function toImageDto(image: Image): ImageDto {
  return {
    id: image.id,
    ownerId: image.ownerId,
    url: imageUrl(image.id),
    originalName: image.originalName,
    mimeType: image.mimeType,
    sizeBytes: image.sizeBytes,
    width: image.width,
    height: image.height,
    alt: image.alt,
    caption: image.caption,
    createdAt: image.createdAt.toISOString(),
    updatedAt: image.updatedAt.toISOString(),
  };
}
