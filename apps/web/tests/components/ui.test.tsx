import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Pagination } from '@/shared/components/ui/pagination';
import { EmptyState, ErrorState } from '@/shared/components/ui/states';

describe('Button', () => {
  it('defaults to type="button" so it never submits a form by accident', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it('is disabled and marked busy while loading', () => {
    render(<Button loading>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('calls its handler when enabled', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('Input', () => {
  it('associates the label with the field', () => {
    render(<Input label="Email" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('marks an invalid field and links the error message to it', () => {
    render(<Input label="Email" error="Enter a valid email address" />);
    const field = screen.getByLabelText('Email');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription('Enter a valid email address');
  });

  it('forwards refs, which react-hook-form depends on', () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<Input label="Name" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });
});

describe('Pagination', () => {
  it('renders nothing when there is only one page', () => {
    const { container } = render(
      <Pagination page={1} totalPages={1} buildHref={(p) => `/x?page=${String(p)}`} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('marks the current page and disables unavailable directions', () => {
    render(<Pagination page={1} totalPages={3} buildHref={(p) => `/users?page=${String(p)}`} />);
    expect(screen.getByRole('link', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Page 2' })).toHaveAttribute('href', '/users?page=2');
    expect(screen.getByText('Prev').closest('[aria-disabled]')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});

describe('state components', () => {
  it('announces an error state as an alert', () => {
    render(
      <ErrorState
        title="Could not load users"
        description="Try again."
        onRetry={() => undefined}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load users');
  });

  it('calls retry from the error state', () => {
    const onRetry = vi.fn();
    render(<ErrorState title="Oops" onRetry={onRetry} />);
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('renders an empty state with a title', () => {
    render(<EmptyState title="No users yet" />);
    expect(screen.getByRole('heading', { name: 'No users yet' })).toBeInTheDocument();
  });
});
