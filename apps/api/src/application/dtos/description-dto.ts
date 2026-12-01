import type { DescriptionDto } from '@app/contracts';
import type { Description } from '@domain/entities/description.js';

export function toDescriptionDto(description: Description): DescriptionDto {
  return {
    id: description.id,
    targetType: description.targetType,
    targetId: description.targetId,
    authorId: description.authorId,
    doc: description.doc,
    plainText: description.plainText,
    createdAt: description.createdAt.toISOString(),
    updatedAt: description.updatedAt.toISOString(),
  };
}
