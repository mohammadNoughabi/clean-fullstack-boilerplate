import { z } from 'zod';

export const IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const;
export type ImageMimeType = (typeof IMAGE_MIME_TYPES)[number];

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const IMAGE_ALT_MAX_LENGTH = 200;
export const IMAGE_CAPTION_MAX_LENGTH = 500;

export const updateImageRequestSchema = z
  .strictObject({
    alt: z.string().trim().max(IMAGE_ALT_MAX_LENGTH).optional(),
    caption: z.string().trim().max(IMAGE_CAPTION_MAX_LENGTH).nullable().optional(),
  })
  .refine((value:{ alt?: string; caption?: string | null }) => Object.keys(value).length > 0, { message: 'Nothing to update' });

export type UpdateImageRequest = z.infer<typeof updateImageRequestSchema>;

export interface ImageDto {
  id: string;
  ownerId: string;
  /** Same-origin path that serves the image bytes. */
  url: string;
  originalName: string;
  mimeType: ImageMimeType;
  sizeBytes: number;
  width: number;
  height: number;
  alt: string;
  caption: string | null;
  createdAt: string;
  updatedAt: string;
}
