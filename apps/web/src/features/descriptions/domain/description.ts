import type { DescriptionDto, TiptapDoc } from '@app/contracts';

export type { DescriptionDto, TiptapDoc };
export { EMPTY_DOC, plainTextFromDoc, tiptapDocSchema, isSafeHref } from '@app/contracts';

export interface DescriptionTarget {
  readonly targetType: string;
  readonly targetId: string;
}

export function imageDescriptionTarget(imageId: string): DescriptionTarget {
  return { targetType: 'image', targetId: imageId };
}

/** Whether a user may change a description: the author, or an administrator. Anyone may create the first one. */
export function canEditDescription(
  user: { id: string; role: string } | null,
  description: Pick<DescriptionDto, 'authorId'> | null,
): boolean {
  if (!user) return false;
  if (!description) return true;
  return description.authorId === user.id || user.role === 'admin';
}
