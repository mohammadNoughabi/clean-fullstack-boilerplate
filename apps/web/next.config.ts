import path from 'node:path';
import type { NextConfig } from 'next';

/**
 * Remote image hosts come from NEXT_PUBLIC_IMAGE_DOMAIN at BUILD time (images.remotePatterns is a
 * build-time setting). Only the configured host is allowed; optimization stays enabled.
 */
function remotePatternsFromEnv(): NonNullable<NonNullable<NextConfig['images']>['remotePatterns']> {
  const raw = process.env.NEXT_PUBLIC_IMAGE_DOMAIN;
  if (!raw) return [];
  const url = new URL(raw);
  return [
    {
      protocol: url.protocol === 'http:' ? 'http' : 'https',
      hostname: url.hostname,
      port: url.port,
      pathname: '/**',
    },
  ];
}

const nextConfig: NextConfig = {
  // The app sits in apps/web of the monorepo; tracing from the repository root bundles @app/contracts too.
  outputFileTracingRoot: path.resolve(process.cwd(), '../..'),
  // Standalone bundle is opt-in: the Docker build sets NEXT_OUTPUT=standalone. Local `next start` needs no flag.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: remotePatternsFromEnv(),
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
