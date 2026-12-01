import { describe, expect, it } from 'vitest';
import { parsePublicEnv } from '@/core/config/public-env';
import { parseServerEnv } from '@/core/config/server-env';

describe('parsePublicEnv', () => {
  it('applies defaults for optional values', () => {
    const env = parsePublicEnv({ NEXT_PUBLIC_SITE_URL: 'https://example.com' });
    expect(env.NEXT_PUBLIC_API_URL).toBe('');
    expect(env.NEXT_PUBLIC_SITE_NAME).toBe('Next Clean Boilerplate');
    expect(env.NEXT_PUBLIC_DEFAULT_LOCALE).toBe('en');
    expect(env.NEXT_PUBLIC_DEFAULT_OG_IMAGE).toBe('/og-default.png');
  });

  it('fails fast when the site URL is missing', () => {
    expect(() => parsePublicEnv({})).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it('rejects a site URL that is not absolute', () => {
    expect(() => parsePublicEnv({ NEXT_PUBLIC_SITE_URL: '/relative' })).toThrow(/absolute URL/);
  });
});

describe('parseServerEnv', () => {
  it('accepts an absolute API URL', () => {
    expect(parseServerEnv({ API_SERVER_URL: 'http://api:4000' }).API_SERVER_URL).toBe(
      'http://api:4000',
    );
  });

  it('fails fast when the API URL is missing', () => {
    expect(() => parseServerEnv({})).toThrow(/API_SERVER_URL/);
  });
});
