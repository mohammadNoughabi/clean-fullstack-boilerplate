import type { TiptapDoc } from '@app/contracts';
import type { Description } from '../entities/description.js';

export interface DescriptionRecord {
  readonly targetType: string;
  readonly targetId: string;
  readonly authorId: string;
  readonly doc: TiptapDoc;
  readonly plainText: string;
}

export interface DescriptionRepository {
  findByTarget(targetType: string, targetId: string): Promise<Description | null>;
  /** Creates or replaces the description for a target. Returns the stored record. */
  save(record: DescriptionRecord): Promise<Description>;
  delete(targetType: string, targetId: string): Promise<boolean>;
}
