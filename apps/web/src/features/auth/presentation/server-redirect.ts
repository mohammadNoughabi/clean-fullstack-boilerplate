import 'server-only';
import { redirect } from 'next/navigation';

/**
 * Recovers an expired session from a Server Component: the route handler refreshes the session
 * and sends the user back. The `attempted` flag stops an endless loop when the refresh cannot
 * restore access, in which case the user is sent to log in.
 */
export function redirectForSessionRecovery(currentPath: string, alreadyAttempted: boolean): never {
  if (alreadyAttempted) {
    redirect(`/login?next=${encodeURIComponent(currentPath)}`);
  }
  const returnPath = currentPath.includes('?')
    ? `${currentPath}&attempted=1`
    : `${currentPath}?attempted=1`;
  redirect(`/api/auth/session-refresh?next=${encodeURIComponent(returnPath)}`);
}
