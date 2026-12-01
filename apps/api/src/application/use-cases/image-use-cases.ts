import { IMAGE_MAX_BYTES, type ImageDto, type UpdateImageRequest } from '@app/contracts';
import { BadRequestError, ForbiddenError, NotFoundError } from '@domain/errors/app-error.js';
import type { ImageRepository } from '@domain/interfaces/image-repository.js';
import type { Image } from '@domain/entities/image.js';
import {
  buildPaginationMeta,
  resolvePagination,
  type PaginatedResult,
} from '@shared/utils/pagination.js';
import { toImageDto } from '../dtos/image-dto.js';
import type { FileStorage } from '../interfaces/file-storage.js';
import type { ImageInspector } from '../interfaces/image-inspector.js';
import type { Requester } from './get-user.js';

export interface UploadImageCommand {
  readonly file: {
    readonly originalName: string;
    readonly mimeType: string;
    readonly buffer: Buffer;
  };
  readonly alt?: string;
  readonly caption?: string | null;
}

/** Owners manage their own images; admins manage every image. */
function assertCanManage(requester: Requester, image: Image): void {
  if (image.ownerId !== requester.userId && requester.role !== 'admin') {
    throw new ForbiddenError('You can only change your own images');
  }
}

export class UploadImageUseCase {
  constructor(
    private readonly images: ImageRepository,
    private readonly storage: FileStorage,
    private readonly inspector: ImageInspector,
  ) {}

  async execute(owner: Requester, command: UploadImageCommand): Promise<ImageDto> {
    if (command.file.buffer.byteLength > IMAGE_MAX_BYTES) {
      throw new BadRequestError('Image is larger than the allowed maximum');
    }
    const info = this.inspector.inspect(command.file.buffer);
    if (info.mimeType !== command.file.mimeType) {
      throw new BadRequestError('File content does not match its declared type');
    }

    const stored = await this.storage.save({
      originalName: command.file.originalName,
      mimeType: info.mimeType,
      buffer: command.file.buffer,
    });

    try {
      const image = await this.images.create({
        ownerId: owner.userId,
        storageKey: stored.key,
        originalName: stored.originalName,
        mimeType: info.mimeType,
        sizeBytes: stored.size,
        width: info.width,
        height: info.height,
        alt: command.alt ?? '',
        caption: command.caption ?? null,
      });
      return toImageDto(image);
    } catch (error) {
      // Keep storage and database consistent: no orphaned file when the record cannot be written.
      await this.storage.delete(stored.key).catch(() => undefined);
      throw error;
    }
  }
}

export class ListImagesUseCase {
  constructor(private readonly images: ImageRepository) {}

  async execute(
    requester: Requester,
    query: { page?: number; limit?: number },
  ): Promise<PaginatedResult<ImageDto>> {
    const params = resolvePagination(query);
    const { items, total } = await this.images.list({
      ownerId: requester.role === 'admin' ? undefined : requester.userId,
      offset: params.offset,
      limit: params.limit,
    });
    return { items: items.map(toImageDto), pagination: buildPaginationMeta(params, total) };
  }
}

export class GetImageUseCase {
  constructor(private readonly images: ImageRepository) {}

  async execute(id: string): Promise<ImageDto> {
    const image = await this.images.findById(id);
    if (!image) throw new NotFoundError('Image not found');
    return toImageDto(image);
  }
}

export class GetImageFileUseCase {
  constructor(
    private readonly images: ImageRepository,
    private readonly storage: FileStorage,
  ) {}

  async execute(id: string): Promise<{ image: ImageDto; buffer: Buffer; mimeType: string }> {
    const image = await this.images.findById(id);
    if (!image) throw new NotFoundError('Image not found');
    const buffer = await this.storage.read(image.storageKey);
    return { image: toImageDto(image), buffer, mimeType: image.mimeType };
  }
}

export class UpdateImageUseCase {
  constructor(private readonly images: ImageRepository) {}

  async execute(requester: Requester, id: string, patch: UpdateImageRequest): Promise<ImageDto> {
    const image = await this.images.findById(id);
    if (!image) throw new NotFoundError('Image not found');
    assertCanManage(requester, image);

    const updated = await this.images.update(id, {
      ...(patch.alt !== undefined ? { alt: patch.alt } : {}),
      ...(patch.caption !== undefined ? { caption: patch.caption } : {}),
    });
    if (!updated) throw new NotFoundError('Image not found');
    return toImageDto(updated);
  }
}

export class DeleteImageUseCase {
  constructor(
    private readonly images: ImageRepository,
    private readonly storage: FileStorage,
  ) {}

  async execute(requester: Requester, id: string): Promise<void> {
    const image = await this.images.findById(id);
    if (!image) throw new NotFoundError('Image not found');
    assertCanManage(requester, image);

    await this.images.delete(id);
    // The record is gone; a missing file is not an error worth reporting.
    await this.storage.delete(image.storageKey).catch(() => undefined);
  }
}
