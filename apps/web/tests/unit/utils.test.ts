import { describe, expect, it } from 'vitest';
import { buildPaginatedHref, getPageWindow, parsePaginationQuery } from '@/core/utils/pagination';
import { safeInternalPath } from '@/core/utils/safe-redirect';
import { formatDate } from '@/core/utils/format-date';
import { getInitials } from '@/shared/components/ui/avatar';
import { serializeJsonLd, breadcrumbJsonLd } from '@/core/seo/json-ld';
import { buildPageMetadata, absoluteUrl } from '@/core/seo/metadata';

describe('parsePaginationQuery', () => {
  it('uses defaults for missing or invalid values', () => {
    expect(parsePaginationQuery({})).toEqual({ page: 1, limit: 10 });
    expect(parsePaginationQuery({ page: 'abc', limit: '-4' })).toEqual({ page: 1, limit: 10 });
  });

  it('caps the page size', () => {
    expect(parsePaginationQuery({ page: '3', limit: '5000' })).toEqual({ page: 3, limit: 100 });
  });
});

describe('buildPaginatedHref', () => {
  it('keeps the page size and extra filters in the URL', () => {
    expect(buildPaginatedHref('/users', 2, 20, { q: 'ada' })).toBe('/users?q=ada&page=2&limit=20');
  });

  it('drops empty filters', () => {
    expect(buildPaginatedHref('/users', 1, 10, { q: undefined })).toBe('/users?page=1&limit=10');
  });
});

describe('getPageWindow', () => {
  it('shows every page when the range is short', () => {
    expect(getPageWindow(2, 4)).toEqual([1, 2, 3, 4]);
  });

  it('collapses long ranges with ellipses around the current page', () => {
    expect(getPageWindow(10, 20)).toEqual([1, 'ellipsis', 9, 10, 11, 'ellipsis', 20]);
  });

  it('handles the first and last pages without duplicate entries', () => {
    expect(getPageWindow(1, 20)).toEqual([1, 2, 'ellipsis', 20]);
    expect(getPageWindow(20, 20)).toEqual([1, 'ellipsis', 19, 20]);
  });

  it('returns nothing for zero pages', () => {
    expect(getPageWindow(1, 0)).toEqual([]);
  });
});

describe('safeInternalPath', () => {
  it('accepts same-origin paths', () => {
    expect(safeInternalPath('/profile?tab=1')).toBe('/profile?tab=1');
  });

  it.each(['https://evil.example', '//evil.example', '/\\evil.example', '', null, undefined])(
    'rejects %j and falls back',
    (value) => {
      expect(safeInternalPath(value, '/home')).toBe('/home');
    },
  );
});

describe('formatDate', () => {
  it('formats in UTC so server and browser agree', () => {
    expect(formatDate('2026-01-05T23:30:00.000Z')).toBe('5 Jan 2026');
  });

  it('handles invalid input', () => {
    expect(formatDate('not a date')).toBe('Unknown');
  });
});

describe('getInitials', () => {
  it('uses the first and last initials', () => {
    expect(getInitials('Ada Lovelace')).toBe('AL');
    expect(getInitials('cher')).toBe('C');
    expect(getInitials('   ')).toBe('?');
  });
});

describe('SEO helpers', () => {
  it('builds an absolute canonical URL from the site URL', () => {
    expect(absoluteUrl('/users?page=2')).toBe('https://example.com/users?page=2');
  });

  it('marks private pages as non-indexable with a canonical URL', () => {
    const metadata = buildPageMetadata({
      title: 'Profile',
      description: 'd',
      path: '/profile',
      noIndex: true,
    });
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.alternates?.canonical).toBe('https://example.com/profile');
  });

  it('escapes "<" so JSON-LD cannot break out of its script tag', () => {
    const json = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(json).not.toContain('</script>');
    expect(JSON.parse(json)).toEqual({ name: '</script><script>alert(1)</script>' });
  });

  it('numbers breadcrumb items from one', () => {
    const data = breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Users', path: '/users' },
    ]) as { itemListElement: Array<{ position: number; item: string }> };
    expect(data.itemListElement.map((item) => item.position)).toEqual([1, 2]);
    expect(data.itemListElement[1]?.item).toBe('https://example.com/users');
  });
});
