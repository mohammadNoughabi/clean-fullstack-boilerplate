import { randomUUID } from 'node:crypto';
import type { Image } from '@domain/entities/image.js';
import type {
  ImageListQuery,
  ImagePatch,
  ImageRepository,
  NewImage,
} from '@domain/interfaces/image-repository.js';

/** Non-persistent adapter for tests and development without a database. */
export class InMemoryImageRepository implements ImageRepository {
  private readonly images = new Map<string, Image>();

  async create(input: NewImage): Promise<Image> {
    const now = new Date();
    const image: Image = { ...input, id: randomUUID(), createdAt: now, updatedAt: now };
    this.images.set(image.id, image);
    return image;
  }

  async findById(id: string): Promise<Image | null> {
    return this.images.get(id) ?? null;
  }

  async list({
    ownerId,
    offset,
    limit,
  }: ImageListQuery): Promise<{ items: Image[]; total: number }> {
    const all = [...this.images.values()]
      .filter((image) => ownerId === undefined || image.ownerId === ownerId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return { items: all.slice(offset, offset + limit), total: all.length };
  }

  async update(id: string, patch: ImagePatch): Promise<Image | null> {
    const current = this.images.get(id);
    if (!current) return null;
    const updated: Image = {
      ...current,
      ...(patch.alt !== undefined ? { alt: patch.alt } : {}),
      ...(patch.caption !== undefined ? { caption: patch.caption } : {}),
      updatedAt: new Date(),
    };
    this.images.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.images.delete(id);
  }
}
