import { PAGINATION_DEFAULTS } from '@app/contracts';

export const DEFAULT_PAGE_SIZE = PAGINATION_DEFAULTS.limit;
export const MAX_PAGE_SIZE = PAGINATION_DEFAULTS.maxLimit;

export interface PaginationQuery {
  readonly page: number;
  readonly limit: number;
}

function toPositiveInteger(value: string | undefined, fallback: number): number {
  if (value === undefined || value.trim() === '') return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/** Parses page and limit from URL search params, clamping to safe bounds. */
export function parsePaginationQuery(params: { page?: string; limit?: string }): PaginationQuery {
  const limit = Math.min(toPositiveInteger(params.limit, DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE);
  return { page: toPositiveInteger(params.page, 1), limit };
}

/** Builds a shareable URL that keeps the current page size and any extra filters. */
export function buildPaginatedHref(
  basePath: string,
  page: number,
  limit: number,
  extra: Readonly<Record<string, string | undefined>> = {},
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(extra)) {
    if (value) params.set(key, value);
  }
  params.set('page', String(page));
  params.set('limit', String(limit));
  return `${basePath}?${params.toString()}`;
}

export type PageWindowItem = number | 'ellipsis';

/** Returns page numbers to display, using ellipses to keep long ranges compact. */
export function getPageWindow(current: number, totalPages: number, siblings = 1): PageWindowItem[] {
  if (totalPages <= 0) return [];
  const first = 1;
  const last = totalPages;
  if (last === first) return [first];

  const start = Math.max(current - siblings, first + 1);
  const end = Math.min(current + siblings, last - 1);

  const items: PageWindowItem[] = [first];
  if (start > first + 1) items.push('ellipsis');
  for (let page = start; page <= end; page += 1) items.push(page);
  if (end < last - 1) items.push('ellipsis');
  items.push(last);
  return items;
}
