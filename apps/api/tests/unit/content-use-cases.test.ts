import { describe, expect, it } from 'vitest';
import { EMPTY_DOC, IMAGE_MAX_BYTES, type TiptapDoc } from '@app/contracts';
import {
  UploadImageUseCase,
  ListImagesUseCase,
  UpdateImageUseCase,
  DeleteImageUseCase,
  GetImageFileUseCase,
} from '@application/use-cases/image-use-cases.js';
import {
  SaveDescriptionUseCase,
  GetDescriptionUseCase,
  DeleteDescriptionUseCase,
} from '@application/use-cases/description-use-cases.js';
import type { FileInput, FileStorage, StoredFile } from '@application/interfaces/file-storage.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '@domain/errors/app-error.js';
import { InMemoryImageRepository } from '@infrastructure/repositories/in-memory-image-repository.js';
import { InMemoryDescriptionRepository } from '@infrastructure/repositories/in-memory-description-repository.js';
import { ImageSizeInspector } from '@infrastructure/images/image-inspector.js';
import { makePng } from '@tests/helpers/png.js';

const ALICE = { userId: 'alice', role: 'regular' as const };
const BOB = { userId: 'bob', role: 'regular' as const };
const ADMIN = { userId: 'root', role: 'admin' as const };

/** In-memory file storage so use cases are tested without touching the disk. */
function memoryStorage(): FileStorage & { files: Map<string, Buffer> } {
  const files = new Map<string, Buffer>();
  let counter = 0;
  return {
    files,
    async save(input: FileInput): Promise<StoredFile> {
      counter += 1;
      const key = `file-${String(counter)}.${input.mimeType.split('/')[1] ?? 'bin'}`;
      files.set(key, input.buffer);
      return {
        key,
        mimeType: input.mimeType,
        size: input.buffer.byteLength,
        originalName: input.originalName,
      };
    },
    async read(key: string): Promise<Buffer> {
      const buffer = files.get(key);
      if (!buffer) throw new NotFoundError('File not found');
      return buffer;
    },
    async delete(key: string): Promise<void> {
      files.delete(key);
    },
  };
}

function setup() {
  const images = new InMemoryImageRepository();
  const descriptions = new InMemoryDescriptionRepository();
  const storage = memoryStorage();
  const inspector = new ImageSizeInspector();
  return {
    images,
    descriptions,
    storage,
    upload: new UploadImageUseCase(images, storage, inspector),
    list: new ListImagesUseCase(images),
    file: new GetImageFileUseCase(images, storage),
    update: new UpdateImageUseCase(images),
    remove: new DeleteImageUseCase(images, storage),
    saveDescription: new SaveDescriptionUseCase(descriptions),
    getDescription: new GetDescriptionUseCase(descriptions),
    deleteDescription: new DeleteDescriptionUseCase(descriptions),
  };
}

const png = (name = 'photo.png') => ({
  originalName: name,
  mimeType: 'image/png',
  buffer: makePng(10, 7),
});

describe('image use cases', () => {
  it('stores an uploaded image with its detected dimensions and public URL', async () => {
    const s = setup();
    const image = await s.upload.execute(ALICE, { file: png(), alt: 'A square', caption: null });
    expect(image).toMatchObject({
      ownerId: 'alice',
      width: 10,
      height: 7,
      mimeType: 'image/png',
      alt: 'A square',
    });
    expect(image.url).toBe(`/api/images/${image.id}/file`);
    expect(s.storage.files.size).toBe(1);
  });

  it('rejects bytes that are not an image, even when the declared type is an image', async () => {
    const s = setup();
    await expect(
      s.upload.execute(ALICE, {
        file: {
          originalName: 'x.png',
          mimeType: 'image/png',
          buffer: Buffer.from('MZ not an image'),
        },
      }),
    ).rejects.toBeInstanceOf(BadRequestError);
    expect(s.storage.files.size).toBe(0);
  });

  it('rejects content whose real format differs from the declared type', async () => {
    const s = setup();
    await expect(
      s.upload.execute(ALICE, {
        file: { originalName: 'x.jpg', mimeType: 'image/jpeg', buffer: makePng(4, 4) },
      }),
    ).rejects.toThrow(/does not match/);
  });

  it('rejects files over the size limit before inspecting them', async () => {
    const s = setup();
    await expect(
      s.upload.execute(ALICE, {
        file: {
          originalName: 'big.png',
          mimeType: 'image/png',
          buffer: Buffer.alloc(IMAGE_MAX_BYTES + 1),
        },
      }),
    ).rejects.toBeInstanceOf(BadRequestError);
  });

  it('lets owners edit their images but not other users, while admins may edit any', async () => {
    const s = setup();
    const image = await s.upload.execute(ALICE, { file: png() });
    await expect(s.update.execute(BOB, image.id, { alt: 'hijacked' })).rejects.toBeInstanceOf(
      ForbiddenError,
    );
    expect((await s.update.execute(ALICE, image.id, { alt: 'mine' })).alt).toBe('mine');
    expect((await s.update.execute(ADMIN, image.id, { caption: 'moderated' })).caption).toBe(
      'moderated',
    );
  });

  it("lists only the caller's images, or everything for admins", async () => {
    const s = setup();
    await s.upload.execute(ALICE, { file: png('a.png') });
    await s.upload.execute(BOB, { file: png('b.png') });
    expect((await s.list.execute(ALICE, {})).items).toHaveLength(1);
    expect((await s.list.execute(ADMIN, {})).items).toHaveLength(2);
  });

  it('deletes the record and the file, and refuses deletes by other users', async () => {
    const s = setup();
    const image = await s.upload.execute(ALICE, { file: png() });
    await expect(s.remove.execute(BOB, image.id)).rejects.toBeInstanceOf(ForbiddenError);
    await s.remove.execute(ALICE, image.id);
    expect(s.storage.files.size).toBe(0);
    await expect(s.file.execute(image.id)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('description use cases', () => {
  const doc: TiptapDoc = {
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }],
  };
  const target = { targetType: 'image', targetId: 'img-1' };

  it('stores the plain text next to the document', async () => {
    const s = setup();
    const description = await s.saveDescription.execute(ALICE, target, doc);
    expect(description).toMatchObject({
      plainText: 'Hello',
      authorId: 'alice',
      targetType: 'image',
    });
  });

  it('keeps the original author when an admin replaces the description', async () => {
    const s = setup();
    await s.saveDescription.execute(ALICE, target, doc);
    const updated = await s.saveDescription.execute(ADMIN, target, EMPTY_DOC);
    expect(updated.authorId).toBe('alice');
    expect(updated.plainText).toBe('');
  });

  it("blocks other users from replacing or deleting someone else's description", async () => {
    const s = setup();
    await s.saveDescription.execute(ALICE, target, doc);
    await expect(s.saveDescription.execute(BOB, target, doc)).rejects.toBeInstanceOf(
      ForbiddenError,
    );
    await expect(s.deleteDescription.execute(BOB, target)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('reports missing descriptions as not found', async () => {
    const s = setup();
    await expect(s.getDescription.execute(target)).rejects.toBeInstanceOf(NotFoundError);
    await expect(s.deleteDescription.execute(ALICE, target)).rejects.toBeInstanceOf(NotFoundError);
  });
});
