import type { ImageMimeType } from '@app/contracts';
import type { Image } from '../entities/image.js';

export interface NewImage {
  readonly ownerId: string;
  readonly storageKey: string;
  readonly originalName: string;
  readonly mimeType: ImageMimeType;
  readonly sizeBytes: number;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  readonly caption: string | null;
}

export interface ImagePatch {
  readonly alt?: string;
  readonly caption?: string | null;
}

export interface ImageListQuery {
  /** When set, only images owned by this user are returned. */
  readonly ownerId?: string;
  readonly offset: number;
  readonly limit: number;
}

export interface ImageRepository {
  create(input: NewImage): Promise<Image>;
  findById(id: string): Promise<Image | null>;
  list(query: ImageListQuery): Promise<{ items: Image[]; total: number }>;
  update(id: string, patch: ImagePatch): Promise<Image | null>;
  delete(id: string): Promise<boolean>;
}
