import { IMAGE_MAX_BYTES, IMAGE_MIME_TYPES, type ImageDto } from '@app/contracts';

export type { ImageDto };
export { IMAGE_MAX_BYTES, IMAGE_MIME_TYPES };

/** Client-side check for quick feedback. The API inspects the real bytes and is authoritative. */
export function validateImageFile(file: { type: string; size: number }): string | null {
  if (!(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return 'Choose a PNG, JPEG, WebP or GIF image.';
  }
  if (file.size === 0) return 'The file is empty.';
  if (file.size > IMAGE_MAX_BYTES)
    return `Images must be ${formatBytes(IMAGE_MAX_BYTES)} or smaller.`;
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${String(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
