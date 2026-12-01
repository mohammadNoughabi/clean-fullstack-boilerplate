/** Categories the UI can branch on. Mirrors the HTTP status families the Express API returns. */
export type AppErrorKind =
  | 'network'
  | 'timeout'
  | 'cancelled'
  | 'validation'
  | 'unauthenticated'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'server'
  | 'unknown';

export interface AppErrorInit {
  readonly kind: AppErrorKind;
  readonly code: string;
  readonly message: string;
  readonly status?: number;
  readonly fieldErrors?: Readonly<Record<string, string>>;
}

export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly code: string;
  readonly status: number | undefined;
  readonly fieldErrors: Readonly<Record<string, string>>;

  constructor(init: AppErrorInit) {
    super(init.message);
    this.name = 'AppError';
    this.kind = init.kind;
    this.code = init.code;
    this.status = init.status;
    this.fieldErrors = init.fieldErrors ?? {};
  }
}

export function kindFromStatus(status: number): AppErrorKind {
  if (status === 400 || status === 422) return 'validation';
  if (status === 401) return 'unauthenticated';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not_found';
  if (status === 409) return 'conflict';
  if (status >= 500) return 'server';
  return 'unknown';
}

export function isAppErrorKind(error: unknown, kind: AppErrorKind): error is AppError {
  return error instanceof AppError && error.kind === kind;
}
