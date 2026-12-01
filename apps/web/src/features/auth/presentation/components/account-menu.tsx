'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Avatar } from '@/shared/components/ui/avatar';
import { Button, buttonClasses } from '@/shared/components/ui/button';
import { useCurrentUser, useLogout } from '../hooks';

/** Account area of the navbar: log in / register when signed out, profile and log out when signed in. */
export function AccountMenu() {
  const { data: user, isPending } = useCurrentUser();
  const logout = useLogout();
  const router = useRouter();

  if (isPending) {
    return (
      <div
        aria-hidden="true"
        className="h-10 w-32 animate-pulse border-2 border-black bg-surface"
      />
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
          Log in
        </Link>
        <Link href="/register" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
          Register
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link href="/profile" className="flex items-center gap-2 font-bold">
        <Avatar name={user.name} size="sm" />
        <span className="hidden lg:inline">{user.name}</span>
        <span className="sr-only">View profile</span>
      </Link>
      <Button
        variant="outline"
        size="sm"
        loading={logout.isPending}
        onClick={() =>
          logout.mutate(undefined, {
            onSettled: () => {
              router.replace('/');
              router.refresh();
            },
          })
        }
      >
        Log out
      </Button>
    </div>
  );
}
