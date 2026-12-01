import { Router } from 'express';
import { saveDescriptionRequestSchema } from '@app/contracts';
import type { TokenService } from '@application/interfaces/token-service.js';
import type { createDescriptionsController } from '../controllers/descriptions.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { asyncHandler } from '../middlewares/async-handler.js';
import { validate } from '../middlewares/validate.js';
import { descriptionParamsSchema } from '../validators/content.validators.js';

type DescriptionsController = ReturnType<typeof createDescriptionsController>;

export function createDescriptionsRouter(
  controller: DescriptionsController,
  tokens: TokenService,
): Router {
  const router = Router();

  // Public: descriptions are published alongside the resource they describe.
  router.get(
    '/:targetType/:targetId',
    validate({ params: descriptionParamsSchema }),
    asyncHandler(controller.get),
  );

  router.use(authenticate(tokens));
  router.put(
    '/:targetType/:targetId',
    validate({ params: descriptionParamsSchema, body: saveDescriptionRequestSchema }),
    asyncHandler(controller.save),
  );
  router.delete(
    '/:targetType/:targetId',
    validate({ params: descriptionParamsSchema }),
    asyncHandler(controller.remove),
  );
  return router;
}
