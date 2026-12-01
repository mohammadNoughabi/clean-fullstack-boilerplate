import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EMPTY_DOC } from '@app/contracts';
import { RichTextEditor } from '@/features/descriptions/presentation/components/rich-text-editor';

describe('RichTextEditor', () => {
  it('mounts a labelled textbox with a formatting toolbar', async () => {
    render(<RichTextEditor label="Image description" initialDoc={EMPTY_DOC} onChange={vi.fn()} />);

    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Image description' })).toBeInTheDocument(),
    );
    expect(screen.getByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Add or edit link' })).toBeInTheDocument();
  });
});
