'use client';

import Link from 'next/link';
import { normalizeError } from '@/core/http/normalize-error';
import { buttonClasses } from '@/shared/components/ui/button';
import { ErrorState } from '@/shared/components/ui/states';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const appError = normalizeError(error);
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 py-16 md:px-8">
      <ErrorState title="Something went wrong" description={appError.message} onRetry={reset} />
      {error.digest && (
        <p className="text-sm text-text-muted">
          Reference: <code className="font-bold">{error.digest}</code>
        </p>
      )}
      <Link href="/" className={buttonClasses({ variant: 'outline' })}>
        Go to home page
      </Link>
    </section>
  );
}
