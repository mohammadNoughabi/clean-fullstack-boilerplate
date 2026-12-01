import { Router } from 'express';
import multer from 'multer';
import {
  IMAGE_MAX_BYTES,
  IMAGE_MIME_TYPES,
  paginationQuerySchema,
  updateImageRequestSchema,
} from '@app/contracts';
import type { AppConfig } from '@config/config.js';
import type { TokenService } from '@application/interfaces/token-service.js';
import { BadRequestError } from '@domain/errors/app-error.js';
import type { createImagesController } from '../controllers/images.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { asyncHandler } from '../middlewares/async-handler.js';
import { validate } from '../middlewares/validate.js';
import { idParamsSchema } from '../validators/common.js';
import { imageUploadFieldsSchema } from '../validators/content.validators.js';

type ImagesController = ReturnType<typeof createImagesController>;

export function createImagesRouter(
  controller: ImagesController,
  tokens: TokenService,
  config: AppConfig,
): Router {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: Math.min(config.upload.maxFileSize, IMAGE_MAX_BYTES), files: 1, fields: 4 },
    fileFilter: (_req, file, callback) => {
      if ((IMAGE_MIME_TYPES as readonly string[]).includes(file.mimetype)) {
        callback(null, true);
        return;
      }
      // @types/multer types the error slot as null; multer forwards real errors to next(err).
      const reject = callback as unknown as (error: Error, accept: boolean) => void;
      reject(new BadRequestError('Only PNG, JPEG, WebP and GIF images are allowed'), false);
    },
  });

  const router = Router();

  // Public: images are shown on public pages.
  router.get('/:id', validate({ params: idParamsSchema }), asyncHandler(controller.get));
  router.get('/:id/file', validate({ params: idParamsSchema }), asyncHandler(controller.file));

  router.use(authenticate(tokens));
  router.get('/', validate({ query: paginationQuerySchema }), asyncHandler(controller.list));
  router.post(
    '/',
    upload.single('file'),
    validate({ body: imageUploadFieldsSchema }),
    asyncHandler(controller.upload),
  );
  router.patch(
    '/:id',
    validate({ params: idParamsSchema, body: updateImageRequestSchema }),
    asyncHandler(controller.update),
  );
  router.delete('/:id', validate({ params: idParamsSchema }), asyncHandler(controller.remove));
  return router;
}
