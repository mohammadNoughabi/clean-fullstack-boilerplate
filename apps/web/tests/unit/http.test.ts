import { AxiosError } from 'axios';
import { describe, expect, it } from 'vitest';
import { AppError, kindFromStatus } from '@/core/errors/app-error';
import { normalizeError } from '@/core/http/normalize-error';
import { buildCookieHeader } from '@/core/http/forward-cookies';
import { httpError } from '../helpers/axios-error';

describe('kindFromStatus', () => {
  it.each([
    [400, 'validation'],
    [401, 'unauthenticated'],
    [403, 'forbidden'],
    [404, 'not_found'],
    [409, 'conflict'],
    [503, 'server'],
    [418, 'unknown'],
  ] as const)('maps %i to %s', (status, kind) => {
    expect(kindFromStatus(status)).toBe(kind);
  });
});

describe('normalizeError', () => {
  it('passes AppError instances through unchanged', () => {
    const error = new AppError({ kind: 'forbidden', code: 'FORBIDDEN', message: 'no' });
    expect(normalizeError(error)).toBe(error);
  });

  it('keeps the server message and code for expected failures', () => {
    const result = normalizeError(
      httpError(401, {
        success: false,
        message: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS',
      }),
    );
    expect(result).toMatchObject({
      kind: 'unauthenticated',
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password',
    });
  });

  it('hides server internals behind a generic message for 5xx responses', () => {
    const result = normalizeError(
      httpError(500, { message: 'relation "users" does not exist', code: 'X' }),
    );
    expect(result.kind).toBe('server');
    expect(result.message).not.toContain('relation');
  });

  it('maps API validation issues to field errors', () => {
    const result = normalizeError(
      httpError(400, {
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        errors: [
          { field: 'email', message: 'Invalid email address' },
          { field: 'password', message: 'Too short' },
        ],
      }),
    );
    expect(result.fieldErrors).toEqual({ email: 'Invalid email address', password: 'Too short' });
  });

  it('reports network failures without a response', () => {
    const result = normalizeError(new AxiosError('Network Error', 'ERR_NETWORK'));
    expect(result.kind).toBe('network');
  });

  it('reports timeouts', () => {
    const result = normalizeError(new AxiosError('timeout', 'ECONNABORTED'));
    expect(result.kind).toBe('timeout');
  });

  it('turns unknown thrown values into an unknown error', () => {
    expect(normalizeError('boom')).toMatchObject({ kind: 'unknown' });
  });
});

describe('buildCookieHeader', () => {
  const jar = [
    { name: 'access_token', value: 'a' },
    { name: 'refresh_token', value: 'r' },
    { name: 'theme', value: 'dark' },
  ];

  it('forwards only allowlisted cookies', () => {
    expect(buildCookieHeader(jar, ['access_token'])).toBe('access_token=a');
  });

  it('returns undefined when nothing matches', () => {
    expect(buildCookieHeader(jar, ['missing'])).toBeUndefined();
  });
});
