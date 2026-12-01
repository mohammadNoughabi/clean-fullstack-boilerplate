import { imageSize } from 'image-size';
import type { ImageMimeType } from '@app/contracts';
import type { ImageInfo, ImageInspector } from '@application/interfaces/image-inspector.js';
import { BadRequestError } from '@domain/errors/app-error.js';

const FORMAT_TO_MIME: Readonly<Record<string, ImageMimeType>> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
};

/** Detects the format from the file header and reads dimensions. Anything unrecognised is rejected. */
export class ImageSizeInspector implements ImageInspector {
  inspect(buffer: Buffer): ImageInfo {
    let result: ReturnType<typeof imageSize>;
    try {
      result = imageSize(buffer);
    } catch {
      throw new BadRequestError('File is not a supported image');
    }
    const mimeType = result.type ? FORMAT_TO_MIME[result.type] : undefined;
    if (!mimeType || !result.width || !result.height) {
      throw new BadRequestError('File is not a supported image');
    }
    return { mimeType, width: result.width, height: result.height };
  }
}
