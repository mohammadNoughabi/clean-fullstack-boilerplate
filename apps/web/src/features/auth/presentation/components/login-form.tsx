'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { normalizeError } from '@/core/http/normalize-error';
import { Alert } from '@/shared/components/ui/alert';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { loginSchema, type LoginFormValues } from '../../domain/schemas';
import { useLogin } from '../hooks';
import { PasswordField } from './password-field';

export function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const login = useLogin();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await login.mutateAsync(values);
      router.replace(nextPath);
      router.refresh();
    } catch (error) {
      const appError = normalizeError(error);
      const fieldErrors = appError.fieldErrors;
      if (fieldErrors.email) setError('email', { message: fieldErrors.email });
      if (fieldErrors.password) setError('password', { message: fieldErrors.password });
      if (Object.keys(fieldErrors).length > 0) return;

      setFormError(
        appError.code === 'INVALID_CREDENTIALS'
          ? 'The email or password is incorrect.'
          : appError.message,
      );
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-6"
      aria-describedby={formError ? 'login-form-error' : undefined}
    >
      {formError && (
        <div id="login-form-error">
          <Alert variant="danger" title="Could not log in">
            {formError}
          </Alert>
        </div>
      )}

      <Input
        {...register('email')}
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        error={errors.email?.message}
      />

      <PasswordField
        {...register('password')}
        label="Password"
        required
        error={errors.password?.message}
      />

      <Button type="submit" size="lg" fullWidth loading={login.isPending}>
        Log in
      </Button>

      <p className="text-center text-base">
        New here?{' '}
        <Link href="/register" className="font-black underline decoration-[3px] underline-offset-4">
          Create an account
        </Link>
      </p>
    </form>
  );
}
