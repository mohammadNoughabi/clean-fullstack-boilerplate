import Link from 'next/link';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/core/seo/metadata';
import { organizationJsonLd, serializeJsonLd, websiteJsonLd } from '@/core/seo/json-ld';
import { buttonClasses } from '@/shared/components/ui/button';
import { Card, CardBody } from '@/shared/components/ui/card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Home',
  description:
    'A brutalist Next.js foundation with clean architecture, typed APIs, and SEO built in.',
  path: '/',
});

const FEATURES = [
  {
    title: 'Clean layers',
    body: 'Domain, application, and infrastructure stay separate. Components never call the API directly.',
  },
  {
    title: 'Typed contract',
    body: 'Every response is validated against the Express API contract, so UI and backend evolve together.',
  },
  {
    title: 'Built-in SEO',
    body: 'Canonical URLs, Open Graph, robots, sitemap, and structured data are generated for every page.',
  },
] as const;

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd()) }}
      />

      <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-16 md:px-8 md:py-24">
        <p className="inline-flex w-fit border-brutal bg-secondary px-3 py-1 text-sm font-black uppercase tracking-wider shadow-brutal-sm">
          Next.js · Express · TypeScript
        </p>
        <h1 className="max-w-4xl">Build bold. Ship clean.</h1>
        <p className="max-w-2xl text-xl text-text-muted">
          A production-ready starting point with authentication, a typed API layer, and a design
          system you can recognize at a glance.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link href="/users" className={buttonClasses({ size: 'lg' })}>
            Browse users
          </Link>
          <Link href="/register" className={buttonClasses({ variant: 'outline', size: 'lg' })}>
            Create account
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="features-heading"
        className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8"
      >
        <h2 id="features-heading" className="mb-10">
          What is included
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <Card key={feature.title}>
              <CardBody className="flex flex-col gap-4">
                <h3>{feature.title}</h3>
                <p className="text-lg text-text-muted">{feature.body}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
