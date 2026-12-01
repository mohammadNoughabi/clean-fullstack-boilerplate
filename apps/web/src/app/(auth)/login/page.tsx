import Link from 'next/link';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/core/seo/metadata';
import { safeInternalPath } from '@/core/utils/safe-redirect';
import { AuthShell } from '@/features/auth/presentation/components/auth-shell';
import { LoginForm } from '@/features/auth/presentation/components/login-form';
import { Alert } from '@/shared/components/ui/alert';

export const metadata: Metadata = buildPageMetadata({
  title: 'Log in',
  description: 'Log in to your account.',
  path: '/login',
  noIndex: true,
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; registered?: string }>;
}) {
  const params = await searchParams;
  const nextPath = safeInternalPath(params.next, '/');

  return (
    <AuthShell
      title="Log in"
      subtitle="Welcome back. Enter your credentials to continue."
      footnote={
        <p className="text-base text-text-muted">
          Forgot your password? Password reset is not configured in this boilerplate yet.
        </p>
      }
    >
      <div className="flex flex-col gap-6">
        {params.registered === '1' && (
          <Alert variant="success" title="Account created">
            Log in with your new credentials.
          </Alert>
        )}
        <LoginForm nextPath={nextPath} />
      </div>
      <p className="sr-only">
        <Link href="/register">Register</Link>
      </p>
    </AuthShell>
  );
}
