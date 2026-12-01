import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Navbar } from '@/shared/components/layout/navbar';
import { PRIMARY_NAV } from '@/shared/constants/navigation';

vi.mock('next/navigation', () => ({ usePathname: () => '/users' }));

describe('Navbar', () => {
  it('marks the active route with aria-current', () => {
    render(<Navbar items={PRIMARY_NAV} accountSlot={<span>account</span>} />);
    const active = screen.getAllByRole('link', { name: 'Users' })[0];
    expect(active).toHaveAttribute('aria-current', 'page');
  });

  it('opens and closes the mobile menu with the toggle button', async () => {
    render(<Navbar items={PRIMARY_NAV} accountSlot={<span>account</span>} />);
    const toggle = screen.getByRole('button', { name: 'Open menu' });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('navigation', { name: 'Mobile' })).toBeInTheDocument();
  });

  it('closes the mobile menu on Escape', async () => {
    render(<Navbar items={PRIMARY_NAV} accountSlot={<span>account</span>} />);
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('navigation', { name: 'Mobile' })).not.toBeInTheDocument();
  });
});
