import { cn } from '@/core/utils/cn';

export type AvatarSize = 'sm' | 'md' | 'lg';

const SIZES: Record<AvatarSize, string> = {
  sm: 'size-10 text-sm',
  md: 'size-16 text-xl',
  lg: 'size-28 text-4xl',
};

/** Initials derived from a display name, e.g. "Ada Lovelace" → "AL". */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return (first + last).toUpperCase() || '?';
}

export interface AvatarProps {
  name: string;
  size?: AvatarSize;
  className?: string;
}

export function Avatar({ name, size = 'md', className }: AvatarProps) {
  return (
    <div
      role="img"
      aria-label={`Avatar for ${name}`}
      className={cn(
        'flex shrink-0 items-center justify-center border-brutal bg-primary font-black text-black shadow-brutal-sm',
        SIZES[size],
        className,
      )}
    >
      <span aria-hidden="true">{getInitials(name)}</span>
    </div>
  );
}
