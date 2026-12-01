import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPageWindow } from '@/core/utils/pagination';
import { cn } from '@/core/utils/cn';

export interface PaginationProps {
  page: number;
  totalPages: number;
  /** Builds the URL for a page. Pages stay shareable because state lives in the URL. */
  buildHref: (page: number) => string;
  label?: string;
}

const linkBase =
  'inline-flex h-11 min-w-11 items-center justify-center border-brutal px-3 font-black shadow-brutal-sm hover:bg-surface-secondary';

/** Server-compatible pagination built from links, so navigation works without JavaScript. */
export function Pagination({ page, totalPages, buildHref, label = 'Pagination' }: PaginationProps) {
  if (totalPages <= 1) return null;
  const items = getPageWindow(page, totalPages);
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap items-center gap-3">
        <li>
          {hasPrevious ? (
            <Link href={buildHref(page - 1)} className={cn(linkBase, 'bg-white')} rel="prev">
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span className="ml-1">Prev</span>
              <span className="sr-only"> page</span>
            </Link>
          ) : (
            <span aria-disabled="true" className={cn(linkBase, 'bg-background opacity-50')}>
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span className="ml-1">Prev</span>
            </span>
          )}
        </li>
        {items.map((item, index) =>
          item === 'ellipsis' ? (
            <li key={`ellipsis-${String(index)}`} aria-hidden="true" className="px-1 font-black">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={buildHref(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${String(item)}`}
                className={cn(linkBase, item === page ? 'bg-primary text-black' : 'bg-white')}
              >
                {item}
              </Link>
            </li>
          ),
        )}
        <li>
          {hasNext ? (
            <Link href={buildHref(page + 1)} className={cn(linkBase, 'bg-white')} rel="next">
              <span className="mr-1">Next</span>
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <span aria-disabled="true" className={cn(linkBase, 'bg-background opacity-50')}>
              <span className="mr-1">Next</span>
              <ChevronRight className="size-4" aria-hidden="true" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
