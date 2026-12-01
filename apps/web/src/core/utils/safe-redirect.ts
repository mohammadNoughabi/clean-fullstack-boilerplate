/**
 * Accepts only same-origin relative paths for post-login redirects.
 * Rejects protocol-relative ("//evil.com") and backslash tricks, which would leave the site.
 */
export function safeInternalPath(value: string | null | undefined, fallback = '/'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return fallback;
  }
  return value;
}
