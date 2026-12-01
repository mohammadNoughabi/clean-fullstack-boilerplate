import axios from 'axios';
import { AppError, kindFromStatus } from '@/core/errors/app-error';
import type { ApiValidationIssue } from './types';

const FALLBACK_MESSAGES = {
  network: 'Cannot reach the server. Check your connection and try again.',
  timeout: 'The server took too long to respond. Please try again.',
  cancelled: 'The request was cancelled.',
  server: 'Something went wrong on our side. Please try again later.',
  unknown: 'An unexpected error occurred.',
  unauthenticated: 'Your session has expired. Please log in again.',
  forbidden: 'You do not have permission to do this.',
  not_found: 'The requested resource was not found.',
  conflict: 'This resource already exists.',
  validation: 'Some values are invalid. Please check the form.',
} as const;

function fieldErrorsFrom(errors: unknown): Record<string, string> | undefined {
  if (!Array.isArray(errors)) return undefined;
  const result: Record<string, string> = {};
  for (const issue of errors as Partial<ApiValidationIssue>[]) {
    if (typeof issue.field === 'string' && typeof issue.message === 'string') {
      result[issue.field] ??= issue.message;
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

/**
 * Converts any thrown value into an AppError. Server-provided messages are shown only for
 * expected (non-5xx) failures, so internal details never reach the UI.
 */
export function normalizeError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  if (axios.isAxiosError(error)) {
    if (error.code === 'ERR_CANCELED') {
      return new AppError({
        kind: 'cancelled',
        code: 'CANCELLED',
        message: FALLBACK_MESSAGES.cancelled,
      });
    }
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new AppError({ kind: 'timeout', code: 'TIMEOUT', message: FALLBACK_MESSAGES.timeout });
    }
    if (!error.response) {
      return new AppError({
        kind: 'network',
        code: 'NETWORK_ERROR',
        message: FALLBACK_MESSAGES.network,
      });
    }

    const status = error.response.status;
    const kind = kindFromStatus(status);
    const body = (error.response.data ?? {}) as Record<string, unknown>;
    const serverMessage = typeof body.message === 'string' ? body.message : undefined;
    const serverCode = typeof body.code === 'string' ? body.code : undefined;

    return new AppError({
      kind,
      status,
      code: serverCode ?? `HTTP_${String(status)}`,
      message: status < 500 && serverMessage ? serverMessage : FALLBACK_MESSAGES[kind],
      fieldErrors: fieldErrorsFrom(body.errors),
    });
  }

  return new AppError({ kind: 'unknown', code: 'UNKNOWN', message: FALLBACK_MESSAGES.unknown });
}
