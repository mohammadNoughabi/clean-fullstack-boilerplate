'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import type { NavItem } from '@/shared/constants/navigation';
import { Logo } from './logo';

export interface NavbarProps {
  items: readonly NavItem[];
  /** Account area supplied by the app (keeps this shared component free of feature code). */
  accountSlot: ReactNode;
}

function isActive(pathname: string, href: string): boolean {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar({ items, accountSlot }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();

  // Escape closes the mobile menu, as keyboard users expect from a disclosure.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const linkClass = (href: string) =>
    `font-bold uppercase tracking-tight px-3 py-2 border-2 ${
      isActive(pathname, href)
        ? 'border-black bg-primary text-black'
        : 'border-transparent hover:border-black hover:bg-surface-secondary'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-black bg-background">
      <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <Logo />

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-2">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={linkClass(item.href)}
                  aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden md:block">{accountSlot}</div>
          <button
            type="button"
            className="flex size-11 items-center justify-center border-brutal bg-white shadow-brutal-sm md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((current) => !current)}
          >
            {open ? (
              <X className="size-6" aria-hidden="true" />
            ) : (
              <Menu className="size-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id={menuId}
          aria-label="Mobile"
          className="border-t-[3px] border-black bg-surface-secondary md:hidden"
        >
          <ul className="flex flex-col gap-1 p-5">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`block ${linkClass(item.href)}`}
                  aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t-2 border-black p-5" onClickCapture={() => setOpen(false)}>
            {accountSlot}
          </div>
        </nav>
      )}
    </header>
  );
}
