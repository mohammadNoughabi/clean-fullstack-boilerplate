import type { ImageMimeType } from '@app/contracts';

export interface ImageInfo {
  /** Format detected from the file's bytes. */
  readonly mimeType: ImageMimeType;
  readonly width: number;
  readonly height: number;
}

/** Reads the real format and dimensions from file bytes. Declared MIME types are never trusted. */
export interface ImageInspector {
  inspect(buffer: Buffer): ImageInfo;
}
