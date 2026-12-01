import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Card, CardBody, CardHeader } from '@/shared/components/ui/card';
import type { ProfileView } from '../domain/profile';

export function ProfileOverview({ profile }: { profile: ProfileView }) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-5 py-12 md:px-8 md:py-16">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <Avatar name={profile.name} size="lg" />
        <div className="flex flex-col gap-3">
          <p className="text-sm font-black uppercase tracking-wider text-text-muted">
            Your account
          </p>
          <h1 className="text-5xl">{profile.name}</h1>
          <Badge variant={profile.role === 'admin' ? 'info' : 'default'}>{profile.role}</Badge>
        </div>
      </header>

      <Card>
        <CardHeader>
          <h2 className="text-2xl">Account information</h2>
        </CardHeader>
        <CardBody>
          <dl className="grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-black uppercase tracking-wide text-text-muted">
                Full name
              </dt>
              <dd className="mt-1 text-lg font-bold">{profile.name}</dd>
            </div>
            <div>
              <dt className="text-sm font-black uppercase tracking-wide text-text-muted">Email</dt>
              <dd className="mt-1 break-all text-lg font-bold">{profile.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-black uppercase tracking-wide text-text-muted">
                Member since
              </dt>
              <dd className="mt-1 text-lg font-bold">{profile.memberSince}</dd>
            </div>
            <div>
              <dt className="text-sm font-black uppercase tracking-wide text-text-muted">Role</dt>
              <dd className="mt-1 text-lg font-bold capitalize">{profile.role}</dd>
            </div>
          </dl>
        </CardBody>
      </Card>
    </div>
  );
}
