import type { User, UserRole } from '@/shared/types/user';
import { formatDate } from '@/core/utils/format-date';

/** Account information shown on the profile page. Project-specific fields extend this type. */
export interface ProfileView {
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly memberSince: string;
}

export function toProfileView(user: User): ProfileView {
  return {
    name: user.name,
    email: user.email,
    role: user.role,
    memberSince: formatDate(user.createdAt),
  };
}
