import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { AppError } from '@/core/errors/app-error';
import { buildPageMetadata } from '@/core/seo/metadata';
import { breadcrumbJsonLd, serializeJsonLd } from '@/core/seo/json-ld';
import { getUser } from '@/features/users/application/user-use-cases';
import { createServerUsersRepository } from '@/features/users/presentation/server-data';
import { UserDetails } from '@/features/users/presentation/components/user-details';
import { redirectForSessionRecovery } from '@/features/auth/presentation/server-redirect';
import { ErrorState } from '@/shared/components/ui/states';
import type { User } from '@/shared/types/user';

type LoadResult =
  { ok: true; user: User } | { ok: false; reason: 'not_found' | 'unauthenticated' | 'forbidden' };

async function loadUser(id: string): Promise<LoadResult> {
  const repository = await createServerUsersRepository();
  try {
    return { ok: true, user: await getUser(repository, id) };
  } catch (error) {
    // Only expected outcomes become results; anything else is a real failure for error.tsx.
    if (error instanceof AppError) {
      if (error.kind === 'not_found') return { ok: false, reason: 'not_found' };
      if (error.kind === 'unauthenticated') return { ok: false, reason: 'unauthenticated' };
      if (error.kind === 'forbidden') return { ok: false, reason: 'forbidden' };
    }
    throw error;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const path = `/users/${encodeURIComponent(id)}`;
  const result = await loadUser(id);
  // Account pages are personal data: never indexed, even when the user is visible to the viewer.
  return result.ok
    ? buildPageMetadata({
        title: result.user.name,
        description: `Account details for ${result.user.name}.`,
        path,
        noIndex: true,
      })
    : buildPageMetadata({ title: 'User', description: 'User details.', path, noIndex: true });
}

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ attempted?: string }>;
}) {
  const { id } = await params;
  const { attempted } = await searchParams;
  const result = await loadUser(id);

  if (!result.ok) {
    if (result.reason === 'not_found') notFound();
    if (result.reason === 'unauthenticated')
      redirectForSessionRecovery(`/users/${encodeURIComponent(id)}`, attempted === '1');
    return (
      <section className="mx-auto w-full max-w-4xl px-5 py-16 md:px-8">
        <ErrorState
          title="Access denied"
          description="Only administrators can view other accounts."
        />
      </section>
    );
  }

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Users', path: '/users' },
    { name: result.user.name, path: `/users/${encodeURIComponent(result.user.id)}` },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd(breadcrumbs)) }}
      />
      <section className="mx-auto w-full max-w-4xl px-5 py-12 md:px-8 md:py-16">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm font-bold">
          <Link href="/users" className="underline underline-offset-4">
            Users
          </Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{result.user.name}</span>
        </nav>
        <UserDetails user={result.user} />
      </section>
    </>
  );
}
