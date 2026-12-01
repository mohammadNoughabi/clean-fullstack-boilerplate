import { z } from 'zod';

/**
 * Public configuration. Only NEXT_PUBLIC_* variables belong here: Next.js inlines them into the
 * client bundle at BUILD time, so changing them requires a rebuild.
 */
const publicEnvSchema = z.object({
  /** Empty = same-origin (recommended: browser calls /api/* and Next.js proxies it). */
  NEXT_PUBLIC_API_URL: z.string().default(''),
  NEXT_PUBLIC_SITE_URL: z.url({ message: 'NEXT_PUBLIC_SITE_URL must be an absolute URL' }),
  NEXT_PUBLIC_SITE_NAME: z.string().min(1).default('Next Clean Boilerplate'),
  NEXT_PUBLIC_DEFAULT_LOCALE: z.string().min(2).default('en'),
  NEXT_PUBLIC_IMAGE_DOMAIN: z.string().optional(),
  NEXT_PUBLIC_DEFAULT_OG_IMAGE: z.string().default('/og-default.png'),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export function parsePublicEnv(source: Record<string, string | undefined>): PublicEnv {
  const result = publicEnvSchema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid public environment configuration:\n${details}`);
  }
  return result.data;
}

// Each variable is referenced explicitly so Next.js can inline it.
export const publicEnv = parsePublicEnv({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME,
  NEXT_PUBLIC_DEFAULT_LOCALE: process.env.NEXT_PUBLIC_DEFAULT_LOCALE,
  NEXT_PUBLIC_IMAGE_DOMAIN: process.env.NEXT_PUBLIC_IMAGE_DOMAIN,
  NEXT_PUBLIC_DEFAULT_OG_IMAGE: process.env.NEXT_PUBLIC_DEFAULT_OG_IMAGE,
});
