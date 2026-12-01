import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Deterministic configuration for every test. Real values are never read in unit tests.
process.env.NEXT_PUBLIC_SITE_URL ??= 'https://example.com';
process.env.NEXT_PUBLIC_SITE_NAME ??= 'Test Site';
process.env.API_SERVER_URL ??= 'http://api.internal.test:4000';

afterEach(() => {
  cleanup();
});
