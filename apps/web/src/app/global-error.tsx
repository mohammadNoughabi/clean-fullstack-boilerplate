'use client';

import './globals.css';

/** Last-resort boundary: replaces the root layout, so it must render its own <html> and <body>. */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-background p-6 text-text">
        <div
          role="alert"
          className="flex max-w-xl flex-col gap-6 border-brutal bg-white p-8 shadow-brutal"
        >
          <h1 className="text-4xl">Application error</h1>
          <p className="text-lg">An unexpected error stopped the page from loading.</p>
          <button
            type="button"
            onClick={reset}
            className="h-12 w-fit border-brutal bg-primary px-6 font-black uppercase shadow-brutal-sm"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
