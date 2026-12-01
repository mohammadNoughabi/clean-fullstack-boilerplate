import type { Metadata } from 'next';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { getServerQueryClient } from '@/core/query/server-query-client';
import { parsePaginationQuery } from '@/core/utils/pagination';
import { buildPageMetadata } from '@/core/seo/metadata';
import { listUsers } from '@/features/users/application/user-use-cases';
import { createServerUsersRepository } from '@/features/users/presentation/server-data';
import { userKeys } from '@/features/users/presentation/query-keys';
import { UsersTable } from '@/features/users/presentation/components/users-table';

export const metadata: Metadata = buildPageMetadata({
  title: 'Users',
  description: 'Directory of registered users.',
  path: '/users',
  noIndex: true,
});

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; limit?: string }>;
}) {
  const query = parsePaginationQuery(await searchParams);

  // Prefetch on the server so the table renders with data. Errors are not thrown here: a failed
  // prefetch is simply not dehydrated, and the client shows the appropriate error state.
  const queryClient = getServerQueryClient();
  await queryClient.prefetchQuery({
    queryKey: userKeys.list(query),
    queryFn: async ({ signal }) => listUsers(await createServerUsersRepository(), query, signal),
    retry: false,
  });

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-12 md:px-8 md:py-16">
      <header className="flex flex-col gap-4">
        <h1>Users</h1>
        <p className="max-w-2xl text-xl text-text-muted">
          Accounts registered on the platform, newest last.
        </p>
      </header>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <UsersTable filters={query} />
      </HydrationBoundary>
    </section>
  );
}
