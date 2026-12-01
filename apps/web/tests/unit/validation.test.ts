import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from '@/features/auth/domain/schemas';
import { evaluatePasswordStrength } from '@/features/auth/domain/password-strength';

const validRegistration = {
  name: 'Ada',
  email: 'ada@example.com',
  password: 'analytical1',
  confirmPassword: 'analytical1',
  acceptTerms: true,
};

describe('registerSchema', () => {
  it('accepts a valid registration', () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  it('normalizes the email address', () => {
    const result = registerSchema.parse({ ...validRegistration, email: '  ADA@Example.COM ' });
    expect(result.email).toBe('ada@example.com');
  });

  it('requires matching passwords', () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      confirmPassword: 'different1',
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['confirmPassword']);
  });

  it('requires accepting the terms', () => {
    const result = registerSchema.safeParse({ ...validRegistration, acceptTerms: false });
    expect(result.error?.issues.map((issue) => issue.message)).toContain(
      'You must accept the terms to continue',
    );
  });

  it.each([
    ['no digit', 'analytical'],
    ['no letter', '12345678'],
    ['too short', 'ab1'],
  ])('rejects a password with %s', (_label, password) => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      password,
      confirmPassword: password,
    });
    expect(result.success).toBe(false);
  });

  it('rejects passwords longer than the API allows', () => {
    const password = `a1${'x'.repeat(80)}`;
    expect(
      registerSchema.safeParse({ ...validRegistration, password, confirmPassword: password })
        .success,
    ).toBe(false);
  });
});

describe('loginSchema', () => {
  it('rejects an empty password and an invalid email', () => {
    const result = loginSchema.safeParse({ email: 'nope', password: '' });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.message)).toEqual(
      expect.arrayContaining(['Enter a valid email address', 'Password is required']),
    );
  });
});

describe('evaluatePasswordStrength', () => {
  it('reports an empty password as not set', () => {
    expect(evaluatePasswordStrength('')).toEqual({ score: 0, label: 'Not set' });
  });

  it('never rates a short password above weak', () => {
    expect(evaluatePasswordStrength('Ab1!').score).toBeLessThanOrEqual(1);
  });

  it('rates a long, mixed password as strong', () => {
    expect(evaluatePasswordStrength('Correct-Horse-9')).toEqual({ score: 4, label: 'Strong' });
  });
});
