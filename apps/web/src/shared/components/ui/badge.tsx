import type { HTMLAttributes } from 'react';
import { cn } from '@/core/utils/cn';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

const VARIANTS: Record<BadgeVariant, string> = {
  default: 'bg-surface text-text',
  success: 'bg-success text-white',
  warning: 'bg-warning text-black',
  danger: 'bg-danger text-white',
  info: 'bg-secondary text-black',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ variant = 'default', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center border-2 border-black px-2.5 py-1 text-xs font-black uppercase tracking-wider',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
