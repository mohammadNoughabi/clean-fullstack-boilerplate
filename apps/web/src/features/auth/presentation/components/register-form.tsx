'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { normalizeError } from '@/core/http/normalize-error';
import { Alert } from '@/shared/components/ui/alert';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Input } from '@/shared/components/ui/input';
import { registerSchema, type RegisterFormValues } from '../../domain/schemas';
import { useRegister } from '../hooks';
import { PasswordField } from './password-field';
import { PasswordStrengthMeter } from './password-strength-meter';

export function RegisterForm() {
  const router = useRouter();
  const registration = useRegister();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', acceptTerms: false },
  });

  const password = useWatch({ control, name: 'password', defaultValue: '' });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await registration.mutateAsync(values);
      router.push('/login?registered=1');
    } catch (error) {
      const appError = normalizeError(error);
      if (appError.code === 'CONFLICT') {
        setError('email', { message: 'An account with this email already exists' });
        return;
      }
      const fieldErrors = appError.fieldErrors;
      for (const field of ['name', 'email', 'password'] as const) {
        if (fieldErrors[field]) setError(field, { message: fieldErrors[field] });
      }
      if (Object.keys(fieldErrors).length === 0) setFormError(appError.message);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      {formError && (
        <Alert variant="danger" title="Could not create your account">
          {formError}
        </Alert>
      )}

      <Input
        {...register('name')}
        label="Full name"
        autoComplete="name"
        required
        error={errors.name?.message}
      />

      <Input
        {...register('email')}
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        error={errors.email?.message}
      />

      <div className="flex flex-col gap-3">
        <PasswordField
          {...register('password')}
          label="Password"
          autoComplete="new-password"
          required
          error={errors.password?.message}
        />
        <PasswordStrengthMeter password={password} />
      </div>

      <PasswordField
        {...register('confirmPassword')}
        label="Confirm password"
        autoComplete="new-password"
        required
        error={errors.confirmPassword?.message}
      />

      <Checkbox
        {...register('acceptTerms')}
        label="I agree to the terms of service and privacy policy."
        error={errors.acceptTerms?.message}
      />

      <Button type="submit" size="lg" fullWidth loading={registration.isPending}>
        Create account
      </Button>

      <p className="text-center text-base">
        Already registered?{' '}
        <Link href="/login" className="font-black underline decoration-[3px] underline-offset-4">
          Log in
        </Link>
      </p>
    </form>
  );
}
