import { normalizeError } from './normalize-error';

/** User-facing message for a failed request. Field-level details are summarised as a single sentence. */
export function errorMessage(error: unknown): string {
  const appError = normalizeError(error);
  const details = Object.values(appError.fieldErrors);
  return details[0] ?? appError.message;
}
