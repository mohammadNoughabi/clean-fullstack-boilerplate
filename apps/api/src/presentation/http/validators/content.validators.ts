import { z } from 'zod';
import {
  descriptionTargetIdSchema,
  descriptionTargetTypeSchema,
  IMAGE_ALT_MAX_LENGTH,
  IMAGE_CAPTION_MAX_LENGTH,
} from '@app/contracts';

export const descriptionParamsSchema = z.strictObject({
  targetType: descriptionTargetTypeSchema,
  targetId: descriptionTargetIdSchema,
});

/** Multipart text fields that accompany an image upload. */
export const imageUploadFieldsSchema = z.strictObject({
  alt: z.string().trim().max(IMAGE_ALT_MAX_LENGTH).optional(),
  caption: z.string().trim().max(IMAGE_CAPTION_MAX_LENGTH).optional(),
});

export type ImageUploadFields = z.infer<typeof imageUploadFieldsSchema>;
