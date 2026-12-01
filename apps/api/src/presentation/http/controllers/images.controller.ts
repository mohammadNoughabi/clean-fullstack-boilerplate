import type { Request, Response } from 'express';
import type { UpdateImageRequest } from '@app/contracts';
import {
  DeleteImageUseCase,
  GetImageFileUseCase,
  GetImageUseCase,
  ListImagesUseCase,
  UpdateImageUseCase,
  UploadImageUseCase,
} from '@application/use-cases/image-use-cases.js';
import { BadRequestError } from '@domain/errors/app-error.js';
import { sendPaginated, sendSuccess } from '../response.js';
import { getAuth } from '../middlewares/authenticate.js';
import { validatedInput } from '../middlewares/validate.js';
import type { PaginationQuery } from '@app/contracts';
import type { ImageUploadFields } from '../validators/content.validators.js';

export interface ImagesControllerDeps {
  readonly upload: UploadImageUseCase;
  readonly list: ListImagesUseCase;
  readonly get: GetImageUseCase;
  readonly getFile: GetImageFileUseCase;
  readonly update: UpdateImageUseCase;
  readonly remove: DeleteImageUseCase;
}

export function createImagesController(deps: ImagesControllerDeps) {
  return {
    upload: async (req: Request, res: Response): Promise<void> => {
      if (!req.file) {
        throw new BadRequestError('No image was provided under the "file" field');
      }
      const fields = validatedInput<ImageUploadFields>(res.locals, 'body');
      const image = await deps.upload.execute(getAuth(res), {
        file: {
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          buffer: req.file.buffer,
        },
        alt: fields.alt,
        caption: fields.caption ? fields.caption : null,
      });
      sendSuccess(res, 201, { image });
    },

    list: async (_req: Request, res: Response): Promise<void> => {
      const query = validatedInput<PaginationQuery>(res.locals, 'query');
      const page = await deps.list.execute(getAuth(res), query);
      sendPaginated(res, page.items, page.pagination);
    },

    get: async (req: Request, res: Response): Promise<void> => {
      const { id } = req.params as { id: string };
      sendSuccess(res, 200, { image: await deps.get.execute(id) });
    },

    /** Serves the bytes. Keys are unique per image, so the response can be cached as immutable. */
    file: async (req: Request, res: Response): Promise<void> => {
      const { id } = req.params as { id: string };
      const { buffer, mimeType, image } = await deps.getFile.execute(id);
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Length', String(buffer.byteLength));
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Content-Disposition', `inline; filename="${image.id}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(buffer);
    },

    update: async (req: Request, res: Response): Promise<void> => {
      const { id } = req.params as { id: string };
      const patch = validatedInput<UpdateImageRequest>(res.locals, 'body');
      sendSuccess(res, 200, { image: await deps.update.execute(getAuth(res), id, patch) });
    },

    remove: async (req: Request, res: Response): Promise<void> => {
      const { id } = req.params as { id: string };
      await deps.remove.execute(getAuth(res), id);
      sendSuccess(res, 200, { deleted: true });
    },
  };
}
