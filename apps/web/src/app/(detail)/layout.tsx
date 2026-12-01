import type { ReactNode } from 'react';

/**
 * Detail pages call notFound() for missing resources. A loading boundary above them would start the response
 * with status 200, so this group deliberately has no loading.tsx. Next.js only returns 404 before streaming starts.
 */
export default function DetailLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
