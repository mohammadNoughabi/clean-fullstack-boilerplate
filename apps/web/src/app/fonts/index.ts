import localFont from 'next/font/local';

/**
 * Archivo variable font, self-hosted (no runtime request to Google Fonts).
 * A single variable file covers all weights, so only the used range is loaded.
 */
export const fontSans = localFont({
  src: '../../styles/fonts/archivo-latin-wght-normal.woff2',
  variable: '--font-archivo',
  display: 'swap',
  weight: '100 900',
});
