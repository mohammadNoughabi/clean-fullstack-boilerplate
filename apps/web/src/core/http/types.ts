/**
 * API envelope types come from the shared contracts package, so the frontend and the Express API
 * cannot disagree about response shapes.
 */
export type {
  ApiResponse,
  ApiErrorResponse,
  ApiPaginatedResponse,
  ApiValidationIssue,
} from '@app/contracts';
export type { PaginationMeta as ApiPageInfo } from '@app/contracts';
