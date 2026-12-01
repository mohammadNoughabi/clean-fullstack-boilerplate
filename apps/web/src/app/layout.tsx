import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { fontSans } from './fonts';
import { Providers } from './providers';
import { publicEnv } from '@/core/config/public-env';
import { Navbar } from '@/shared/components/layout/navbar';
import { Footer } from '@/shared/components/layout/footer';
import { AccountMenu } from '@/features/auth/presentation/components/account-menu';
import { PRIMARY_NAV } from '@/shared/constants/navigation';
import { SITE_DESCRIPTION } from '@/shared/constants/site';

const siteName = publicEnv.NEXT_PUBLIC_SITE_NAME;

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  applicationName: siteName,
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: SITE_DESCRIPTION,
  icons: { icon: '/icon.svg' },
  openGraph: { siteName, type: 'website' },
};

export const viewport: Viewport = {
  themeColor: '#718355',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={publicEnv.NEXT_PUBLIC_DEFAULT_LOCALE} className={`${fontSans.variable} h-full`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:border-brutal focus:bg-white focus:px-4 focus:py-2 focus:font-bold"
        >
          Skip to content
        </a>
        <Providers>
          <Navbar items={PRIMARY_NAV} accountSlot={<AccountMenu />} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
