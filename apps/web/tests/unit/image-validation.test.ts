import { describe, expect, it } from 'vitest';
import { formatBytes, validateImageFile } from '@/features/images/domain/image';
import { IMAGE_MAX_BYTES } from '@app/contracts';

describe('validateImageFile', () => {
  it.each(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])('accepts %s', (type) => {
    expect(validateImageFile({ type, size: 1024 })).toBeNull();
  });

  it('rejects other types', () => {
    expect(validateImageFile({ type: 'image/svg+xml', size: 1024 })).toMatch(
      /PNG, JPEG, WebP or GIF/,
    );
    expect(validateImageFile({ type: 'application/pdf', size: 1024 })).toMatch(/PNG/);
  });

  it('rejects empty files and files over the limit', () => {
    expect(validateImageFile({ type: 'image/png', size: 0 })).toBe('The file is empty.');
    expect(validateImageFile({ type: 'image/png', size: IMAGE_MAX_BYTES + 1 })).toMatch(
      /5.0 MB or smaller|5 MB or smaller/,
    );
  });
});

describe('formatBytes', () => {
  it('chooses a readable unit', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 MB');
  });
});
