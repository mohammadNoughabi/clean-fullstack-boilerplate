import { randomUUID } from 'node:crypto';
import type { Description } from '@domain/entities/description.js';
import type {
  DescriptionRecord,
  DescriptionRepository,
} from '@domain/interfaces/description-repository.js';

export class InMemoryDescriptionRepository implements DescriptionRepository {
  private readonly descriptions = new Map<string, Description>();

  private key(targetType: string, targetId: string): string {
    return `${targetType}:${targetId}`;
  }

  async findByTarget(targetType: string, targetId: string): Promise<Description | null> {
    return this.descriptions.get(this.key(targetType, targetId)) ?? null;
  }

  async save(record: DescriptionRecord): Promise<Description> {
    const key = this.key(record.targetType, record.targetId);
    const existing = this.descriptions.get(key);
    const now = new Date();
    const description: Description = {
      ...record,
      id: existing?.id ?? randomUUID(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    this.descriptions.set(key, description);
    return description;
  }

  async delete(targetType: string, targetId: string): Promise<boolean> {
    return this.descriptions.delete(this.key(targetType, targetId));
  }
}
