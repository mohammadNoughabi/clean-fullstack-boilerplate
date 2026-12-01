import type { ImageMimeType } from '@app/contracts';

export interface Image {
  readonly id: string;
  readonly ownerId: string;
  readonly storageKey: string;
  readonly originalName: string;
  readonly mimeType: ImageMimeType;
  readonly sizeBytes: number;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  readonly caption: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
