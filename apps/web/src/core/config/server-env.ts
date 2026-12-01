import 'server-only';
import { z } from 'zod';

/**
 * Server-only configuration. Validated lazily on first use (request time), so `next build`
 * does not need runtime secrets or backend addresses. Never import this from client code.
 */
const serverEnvSchema = z.object({
  /** Internal URL of the Express API as seen from the Next.js server (e.g. http://api:4000 in Docker). */
  API_SERVER_URL: z.url({ message: 'API_SERVER_URL must be an absolute URL' }),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  const result = serverEnvSchema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid server environment configuration:\n${details}`);
  }
  return result.data;
}

let cached: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  cached ??= parseServerEnv({ API_SERVER_URL: process.env.API_SERVER_URL });
  return cached;
}
