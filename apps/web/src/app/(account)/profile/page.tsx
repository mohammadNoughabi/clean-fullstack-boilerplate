import type { Metadata } from 'next';
import { AppError } from '@/core/errors/app-error';
import { buildPageMetadata } from '@/core/seo/metadata';
import { isUnauthenticated } from '@/features/auth/application/auth-use-cases';
import { createServerAuthRepository } from '@/features/auth/presentation/server-data';
import { redirectForSessionRecovery } from '@/features/auth/presentation/server-redirect';
import { toProfileView } from '@/features/profile/domain/profile';
import { ProfileOverview } from '@/features/profile/presentation/profile-overview';
import type { User } from '@/shared/types/user';

export const metadata: Metadata = buildPageMetadata({
  title: 'Profile',
  description: 'Your account details.',
  path: '/profile',
  noIndex: true,
});

async function loadCurrentUser(): Promise<User | null> {
  const repository = await createServerAuthRepository();
  try {
    return await repository.me();
  } catch (error) {
    if (isUnauthenticated(error)) return null;
    if (error instanceof AppError) throw error;
    throw error;
  }
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ attempted?: string }>;
}) {
  const { attempted } = await searchParams;
  const user = await loadCurrentUser();

  if (!user) {
    redirectForSessionRecovery('/profile', attempted === '1');
  }

  return <ProfileOverview profile={toProfileView(user)} />;
}
