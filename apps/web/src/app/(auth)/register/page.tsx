import type { Metadata } from 'next';
import { buildPageMetadata } from '@/core/seo/metadata';
import { AuthShell } from '@/features/auth/presentation/components/auth-shell';
import { RegisterForm } from '@/features/auth/presentation/components/register-form';

export const metadata: Metadata = buildPageMetadata({
  title: 'Create account',
  description: 'Create your account.',
  path: '/register',
  noIndex: true,
});

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create account"
      subtitle="Join the platform. Passwords need a letter and a number, and at least eight characters."
    >
      <RegisterForm />
    </AuthShell>
  );
}
