import type { User as PublicUserContract } from '@app/contracts';
import type { User } from '@domain/entities/user.js';

/** The only representation of a user that leaves the application layer. Shared with the web app. */
export type PublicUser = PublicUserContract;

export interface AuthTokens {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export interface AuthResult {
  readonly user: PublicUser;
  readonly tokens: AuthTokens;
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}
