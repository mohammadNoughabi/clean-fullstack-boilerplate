import { z } from 'zod';
import { tiptapDocSchema, type TiptapDoc } from './document.js';

/** Any resource can carry a description. Its type is a short slug such as "image", "product" or "article". */
export const descriptionTargetTypeSchema = z
  .string()
  .regex(/^[a-z][a-z0-9-]{1,39}$/, 'Invalid target type');
export const descriptionTargetIdSchema = z.string().min(1).max(64);

export const saveDescriptionRequestSchema = z.strictObject({
  doc: tiptapDocSchema,
});

export type SaveDescriptionRequest = z.infer<typeof saveDescriptionRequestSchema>;

export interface DescriptionDto {
  id: string;
  targetType: string;
  targetId: string;
  authorId: string;
  doc: TiptapDoc;
  plainText: string;
  createdAt: string;
  updatedAt: string;
}
