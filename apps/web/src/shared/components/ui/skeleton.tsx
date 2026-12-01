import type { HTMLAttributes } from 'react';
import { cn } from '@/core/utils/cn';

/** Placeholder block shown while content loads. Decorative, so hidden from assistive tech. */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn('h-6 animate-pulse bg-surface border-2 border-black', className)}
      {...props}
    />
  );
}
