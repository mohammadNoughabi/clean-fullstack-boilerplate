import { z } from 'zod';

export const PAGINATION_DEFAULTS = { page: 1, limit: 10, maxLimit: 100 } as const;

/** Page metadata returned with every paginated list. */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export const paginationQuerySchema = z.strictObject({
  page: z.coerce.number().int().min(1).default(PAGINATION_DEFAULTS.page),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(PAGINATION_DEFAULTS.maxLimit)
    .default(PAGINATION_DEFAULTS.limit),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
