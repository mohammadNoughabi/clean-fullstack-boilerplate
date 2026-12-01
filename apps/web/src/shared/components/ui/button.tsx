import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  icon?: ReactNode;
}

const BASE =
  'inline-flex items-center justify-center gap-2 border-brutal font-black uppercase tracking-tight select-none ' +
  'transition-[transform,box-shadow,background-color,color] duration-100 ' +
  'hover:translate-x-[3px] hover:translate-y-[3px] active:translate-x-[3px] active:translate-y-[3px] ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-brutal-sm';

// Each variant owns its shadow so the "press" effect (shadow removed on hover) stays consistent.
const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-black shadow-brutal hover:bg-primary-hover hover:text-white hover:shadow-none',
  secondary: 'bg-secondary text-black shadow-brutal hover:bg-surface hover:shadow-none',
  outline: 'bg-white text-text shadow-brutal hover:bg-surface-secondary hover:shadow-none',
  ghost: 'border-transparent bg-transparent text-text shadow-none hover:bg-surface-secondary',
  danger: 'bg-danger text-white shadow-brutal hover:brightness-90 hover:shadow-none',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-10 px-4 text-sm',
  md: 'h-12 px-6 text-base',
  lg: 'h-14 px-8 text-lg',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  icon,
  type = 'button',
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && 'w-full', className)}
      {...props}
    >
      {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : icon}
      <span>{children}</span>
    </button>
  );
}

export interface ButtonClassOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

/** Class string for styling links as buttons, keeping Link and Button visually identical. */
export function buttonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
}: ButtonClassOptions = {}): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && 'w-full');
}
