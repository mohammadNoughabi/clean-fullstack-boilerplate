import type { TiptapDoc } from '@app/contracts';

/** A rich-text description attached to any resource identified by (targetType, targetId). */
export interface Description {
  readonly id: string;
  readonly targetType: string;
  readonly targetId: string;
  readonly authorId: string;
  readonly doc: TiptapDoc;
  readonly plainText: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
