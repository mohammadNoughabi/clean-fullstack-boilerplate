import type { Request, Response } from 'express';
import type { SaveDescriptionRequest } from '@app/contracts';
import {
  DeleteDescriptionUseCase,
  GetDescriptionUseCase,
  SaveDescriptionUseCase,
} from '@application/use-cases/description-use-cases.js';
import { sendSuccess } from '../response.js';
import { getAuth } from '../middlewares/authenticate.js';
import { validatedInput } from '../middlewares/validate.js';
import type { z } from 'zod';
import type { descriptionParamsSchema } from '../validators/content.validators.js';

export interface DescriptionsControllerDeps {
  readonly get: GetDescriptionUseCase;
  readonly save: SaveDescriptionUseCase;
  readonly remove: DeleteDescriptionUseCase;
}

type Target = z.infer<typeof descriptionParamsSchema>;

export function createDescriptionsController(deps: DescriptionsControllerDeps) {
  return {
    get: async (_req: Request, res: Response): Promise<void> => {
      const target = validatedInput<Target>(res.locals, 'params');
      sendSuccess(res, 200, { description: await deps.get.execute(target) });
    },

    save: async (_req: Request, res: Response): Promise<void> => {
      const target = validatedInput<Target>(res.locals, 'params');
      const body = validatedInput<SaveDescriptionRequest>(res.locals, 'body');
      sendSuccess(res, 200, {
        description: await deps.save.execute(getAuth(res), target, body.doc),
      });
    },

    remove: async (_req: Request, res: Response): Promise<void> => {
      const target = validatedInput<Target>(res.locals, 'params');
      await deps.remove.execute(getAuth(res), target);
      sendSuccess(res, 200, { deleted: true });
    },
  };
}
