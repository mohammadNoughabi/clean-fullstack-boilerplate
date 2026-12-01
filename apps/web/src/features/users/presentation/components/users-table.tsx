'use client';

import Link from 'next/link';
import { AppError } from '@/core/errors/app-error';
import { buildPaginatedHref } from '@/core/utils/pagination';
import { formatDate } from '@/core/utils/format-date';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/shared/components/ui/states';
import { Pagination } from '@/shared/components/ui/pagination';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useUsers } from '../hooks';
import type { UserListFilters } from '../query-keys';

function describeError(error: Error): { title: string; description: string } {
  if (error instanceof AppError && error.kind === 'forbidden') {
    return {
      title: 'Admins only',
      description:
        'The user directory is available to administrators. Sign in with an admin account to view it.',
    };
  }
  if (error instanceof AppError && error.kind === 'unauthenticated') {
    return { title: 'Sign in required', description: 'Log in to view the user directory.' };
  }
  return {
    title: 'Could not load users',
    description: error instanceof AppError ? error.message : 'An unexpected error occurred.',
  };
}

export function UsersTable({ filters }: { filters: UserListFilters }) {
  const { data, error, isPending, refetch } = useUsers(filters);

  if (isPending) {
    return (
      <div className="flex flex-col gap-3">
        <LoadingState label="Loading users" />
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-14" />
        ))}
      </div>
    );
  }

  if (error) {
    const { title, description } = describeError(error);
    return <ErrorState title={title} description={description} onRetry={() => void refetch()} />;
  }

  if (data.items.length === 0) {
    return (
      <EmptyState
        title="No users yet"
        description="Accounts will appear here once people register."
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-left">
          <caption className="sr-only">Registered users</caption>
          <thead className="bg-surface-secondary">
            <tr>
              <th
                scope="col"
                className="border-b-[3px] border-black p-4 text-sm font-black uppercase"
              >
                Name
              </th>
              <th
                scope="col"
                className="border-b-[3px] border-black p-4 text-sm font-black uppercase"
              >
                Email
              </th>
              <th
                scope="col"
                className="border-b-[3px] border-black p-4 text-sm font-black uppercase"
              >
                Role
              </th>
              <th
                scope="col"
                className="border-b-[3px] border-black p-4 text-sm font-black uppercase"
              >
                Joined
              </th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((user) => (
              <tr key={user.id} className="border-b-2 border-black last:border-b-0">
                <td className="p-4 font-bold">
                  <Link
                    href={`/users/${encodeURIComponent(user.id)}`}
                    className="underline decoration-[3px] underline-offset-4"
                  >
                    {user.name}
                  </Link>
                </td>
                <td className="p-4 break-all">{user.email}</td>
                <td className="p-4">
                  <Badge variant={user.role === 'admin' ? 'info' : 'default'}>{user.role}</Badge>
                </td>
                <td className="p-4 whitespace-nowrap">{formatDate(user.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Pagination
        page={data.pagination.page}
        totalPages={data.pagination.totalPages}
        label="Users pages"
        buildHref={(page) => buildPaginatedHref('/users', page, filters.limit)}
      />
    </div>
  );
}
