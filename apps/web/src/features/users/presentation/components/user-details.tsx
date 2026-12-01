import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Card, CardBody, CardHeader } from '@/shared/components/ui/card';
import { formatDate } from '@/core/utils/format-date';
import type { User } from '@/shared/types/user';

/** Presentational only: receives data from the page, so it renders on the server. */
export function UserDetails({ user }: { user: User }) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <Avatar name={user.name} size="lg" />
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl">{user.name}</h1>
          <Badge variant={user.role === 'admin' ? 'info' : 'default'}>{user.role}</Badge>
        </div>
      </CardHeader>
      <CardBody>
        <dl className="grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-black uppercase tracking-wide text-text-muted">Email</dt>
            <dd className="mt-1 break-all text-lg font-bold">{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm font-black uppercase tracking-wide text-text-muted">Joined</dt>
            <dd className="mt-1 text-lg font-bold">{formatDate(user.createdAt)}</dd>
          </div>
        </dl>
      </CardBody>
    </Card>
  );
}
