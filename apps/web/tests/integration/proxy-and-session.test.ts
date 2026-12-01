// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET as sessionRefresh } from '@/app/api/auth/session-refresh/route';
import { GET as proxyGet } from '@/app/api/[...path]/route';
import { NextRequest } from 'next/server';

const API = 'http://api.internal.test:4000';

function jsonResponse(status: number, body: unknown, setCookies: string[] = []): Response {
  const headers = new Headers({ 'content-type': 'application/json' });
  for (const cookie of setCookies) headers.append('set-cookie', cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('same-origin API proxy', () => {
  it('forwards the path and query to the API and relays Set-Cookie headers individually', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        jsonResponse(200, { success: true, data: { user: { id: '1' } } }, [
          'access_token=abc; Path=/; HttpOnly',
          'refresh_token=def; Path=/api/auth; HttpOnly',
        ]),
      );
    vi.stubGlobal('fetch', fetchMock);

    const request = new NextRequest('http://localhost:3000/api/users?page=2&limit=5', {
      headers: { cookie: 'access_token=abc', 'x-evil': 'should-not-forward' },
    });
    const response = await proxyGet(request, { params: Promise.resolve({ path: ['users'] }) });

    const [url, init] = fetchMock.mock.calls[0] as [URL, RequestInit & { headers: Headers }];
    expect(url.toString()).toBe(`${API}/api/users?page=2&limit=5`);
    expect(init.headers.get('cookie')).toBe('access_token=abc');
    expect(init.headers.get('x-evil')).toBeNull();

    expect(response.status).toBe(200);
    expect(response.headers.getSetCookie()).toEqual([
      'access_token=abc; Path=/; HttpOnly',
      'refresh_token=def; Path=/api/auth; HttpOnly',
    ]);
  });

  it('returns a consistent 502 when the API is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')));
    const request = new NextRequest('http://localhost:3000/api/users');
    const response = await proxyGet(request, { params: Promise.resolve({ path: ['users'] }) });

    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ code: 'UPSTREAM_UNAVAILABLE', success: false });
  });
});

describe('session refresh route', () => {
  it('refreshes the session, forwards new cookies, and returns the user to the requested page', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse(200, { success: true, data: { csrfToken: 'tok' } }, [
          'csrf_token=tok; Path=/',
        ]),
      )
      .mockResolvedValueOnce(
        jsonResponse(200, { success: true, data: {} }, ['access_token=new; Path=/; HttpOnly']),
      );
    vi.stubGlobal('fetch', fetchMock);

    const request = new NextRequest(
      'http://localhost:3000/api/auth/session-refresh?next=%2Fprofile',
      {
        headers: { cookie: 'refresh_token=old' },
      },
    );
    const response = await sessionRefresh(request);

    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('/profile');
    expect(response.headers.getSetCookie()).toEqual(
      expect.arrayContaining(['access_token=new; Path=/; HttpOnly', 'csrf_token=tok; Path=/']),
    );

    const refreshInit = fetchMock.mock.calls[1]?.[1] as RequestInit & {
      headers: Record<string, string>;
    };
    expect(refreshInit.headers['X-CSRF-Token']).toBe('tok');
    expect(refreshInit.headers.cookie).toContain('refresh_token=old');
  });

  it('sends the user to login and clears auth cookies when the refresh is rejected', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse(401, {
          success: false,
          code: 'REFRESH_TOKEN_MISSING',
          message: 'x',
          errors: null,
        }),
      ),
    );
    const request = new NextRequest(
      'http://localhost:3000/api/auth/session-refresh?next=%2Fprofile',
      {
        headers: { cookie: 'csrf_token=t' },
      },
    );
    const response = await sessionRefresh(request);

    expect(response.headers.get('location')).toBe('/login?next=%2Fprofile');
    expect(response.headers.getSetCookie().join(' ')).toContain('access_token=; Path=/; Max-Age=0');
  });

  it('never redirects to an external site', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          jsonResponse(401, { success: false, code: 'X', message: 'x', errors: null }),
        ),
    );
    const request = new NextRequest(
      'http://localhost:3000/api/auth/session-refresh?next=%2F%2Fevil.example',
      {
        headers: { cookie: 'csrf_token=t' },
      },
    );
    const response = await sessionRefresh(request);
    expect(response.headers.get('location')).not.toContain('evil.example/');
  });
});
