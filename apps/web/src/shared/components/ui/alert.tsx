import type { HTMLAttributes, ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

const STYLES: Record<AlertVariant, { container: string; icon: ReactNode }> = {
  info: { container: 'bg-surface-secondary', icon: <Info className="size-6" aria-hidden="true" /> },
  success: {
    container: 'bg-success text-white',
    icon: <CheckCircle2 className="size-6" aria-hidden="true" />,
  },
  warning: {
    container: 'bg-warning text-black',
    icon: <AlertTriangle className="size-6" aria-hidden="true" />,
  },
  danger: {
    container: 'bg-danger text-white',
    icon: <XCircle className="size-6" aria-hidden="true" />,
  },
};

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
}

/** Inline message. Danger alerts are announced immediately; others politely. */
export function Alert({ variant = 'info', title, children, className, ...props }: AlertProps) {
  const style = STYLES[variant];
  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      className={cn('flex gap-4 border-brutal p-4 shadow-brutal-sm', style.container, className)}
      {...props}
    >
      {style.icon}
      <div className="flex flex-col gap-1">
        {title && <p className="font-black uppercase tracking-tight">{title}</p>}
        <div className="text-base">{children}</div>
      </div>
    </div>
  );
}
