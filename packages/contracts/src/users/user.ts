/** Public user representation. Never contains password hashes or other secrets. */
export const USER_ROLES = ['admin', 'regular'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  /** ISO 8601 timestamp. */
  createdAt: string;
}

export interface UserPayload {
  user: User;
}
