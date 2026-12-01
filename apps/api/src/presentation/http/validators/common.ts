import { z } from 'zod';

// Auth and pagination rules come from the shared contracts so the web app enforces the same limits.
export { emailSchema, nameSchema, passwordSchema, paginationQuerySchema } from '@app/contracts';

export const idParamsSchema = z.strictObject({
  id: z.string().min(1).max(64),
});
