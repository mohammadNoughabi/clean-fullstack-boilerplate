import Link from 'next/link';
import { publicEnv } from '@/core/config/public-env';

/** Wordmark link to the home page. Text-based so it has no image cost and scales cleanly. */
export function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 font-black uppercase tracking-tight text-xl"
    >
      <span
        aria-hidden="true"
        className="flex size-9 items-center justify-center border-brutal bg-primary shadow-brutal-sm"
      >
        N
      </span>
      <span>{publicEnv.NEXT_PUBLIC_SITE_NAME}</span>
    </Link>
  );
}
