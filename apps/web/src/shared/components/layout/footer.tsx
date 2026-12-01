import Link from 'next/link';
import { FOOTER_LINKS } from '@/shared/constants/site';
import { SITE_DESCRIPTION } from '@/shared/constants/site';
import { publicEnv } from '@/core/config/public-env';
import { Logo } from './logo';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t-[3px] border-black bg-black text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 md:grid-cols-[2fr_1fr] md:px-8">
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="max-w-md text-lg text-surface-secondary">{SITE_DESCRIPTION}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-col gap-3">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-bold uppercase tracking-tight underline-offset-4 hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t-2 border-white/20">
        <p className="mx-auto w-full max-w-6xl px-5 py-6 text-sm md:px-8">
          © {year} {publicEnv.NEXT_PUBLIC_SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
