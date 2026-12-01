import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { cn } from '@/core/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  /** Decorative leading icon (hidden from assistive technology). */
  icon?: ReactNode;
  /** Interactive trailing control, e.g. a show/hide password button. */
  endAdornment?: ReactNode;
  /** React 19 passes ref as a prop; react-hook-form relies on it. */
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  label,
  error,
  hint,
  icon,
  endAdornment,
  id,
  className,
  required,
  ref,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy =
    [error ? errorId : null, hint && !error ? hintId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-bold uppercase tracking-wide">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-1 text-danger">
            *
          </span>
        )}
      </label>
      <div className="relative">
        {icon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-text-muted"
          >
            {icon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-12 w-full border-brutal bg-white px-4 text-base text-text placeholder:text-text-muted',
            'disabled:cursor-not-allowed disabled:opacity-60',
            error ? 'shadow-[3px_3px_0_0_var(--color-danger)]' : 'shadow-brutal-sm',
            icon ? 'pl-11' : undefined,
            endAdornment ? 'pr-14' : undefined,
            className,
          )}
          {...props}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 right-2 flex items-center">{endAdornment}</div>
        )}
      </div>
      {hint && !error && (
        <p id={hintId} className="text-sm text-text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm font-bold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
