import Link from 'next/link';
import { buttonClasses } from '@/shared/components/ui/button';

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col items-start gap-6 px-5 py-24 md:px-8">
      <p className="text-sm font-black uppercase tracking-widest text-text-muted">Error 404</p>
      <h1>Page not found</h1>
      <p className="text-xl text-text-muted">
        The page you are looking for does not exist or has moved.
      </p>
      <Link href="/" className={buttonClasses({ size: 'lg' })}>
        Back to home
      </Link>
    </section>
  );
}
