import type { PaginationMeta } from '../pagination/pagination.js';

/**
 * Response envelopes produced by apps/api. Every successful response has `success: true` and a
 * `data` payload; every failure has `success: false` plus a stable machine-readable `code`.
 */
export interface ApiResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiPaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: PaginationMeta;
}

export interface ApiValidationIssue {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code: string;
  errors: ApiValidationIssue[] | null;
}
