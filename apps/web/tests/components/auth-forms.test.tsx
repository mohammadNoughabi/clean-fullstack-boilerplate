import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '@/core/errors/app-error';

/** Required fields carry a visual "*" inside the label, so match the label text with an optional asterisk. */
function field(name: string) {
  return screen.getByLabelText(new RegExp(`^${name}\\*?$`));
}

const hoisted = vi.hoisted(() => ({
  loginMutateAsync: vi.fn(),
  registerMutateAsync: vi.fn(),
  replace: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: hoisted.replace, push: hoisted.push, refresh: hoisted.refresh }),
  usePathname: () => '/',
}));

vi.mock('@/features/auth/presentation/hooks', () => ({
  useLogin: () => ({ mutateAsync: hoisted.loginMutateAsync, isPending: false }),
  useRegister: () => ({ mutateAsync: hoisted.registerMutateAsync, isPending: false }),
}));

import { LoginForm } from '@/features/auth/presentation/components/login-form';
import { RegisterForm } from '@/features/auth/presentation/components/register-form';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('LoginForm', () => {
  it('shows validation messages and does not call the API for an empty submission', async () => {
    render(<LoginForm nextPath="/" />);
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(await screen.findByText('Password is required')).toBeInTheDocument();
    expect(hoisted.loginMutateAsync).not.toHaveBeenCalled();
  });

  it('submits valid credentials and redirects to the requested path', async () => {
    hoisted.loginMutateAsync.mockResolvedValueOnce({ id: '1' });
    render(<LoginForm nextPath="/users" />);

    await userEvent.type(field('Email'), 'ada@example.com');
    await userEvent.type(field('Password'), 'analytical1');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() => expect(hoisted.replace).toHaveBeenCalledWith('/users'));
    expect(hoisted.loginMutateAsync).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'analytical1',
    });
  });

  it('explains invalid credentials without revealing which field was wrong', async () => {
    hoisted.loginMutateAsync.mockRejectedValueOnce(
      new AppError({
        kind: 'unauthenticated',
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
        status: 401,
      }),
    );
    render(<LoginForm nextPath="/" />);

    await userEvent.type(field('Email'), 'ada@example.com');
    await userEvent.type(field('Password'), 'wrong-pass1');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('The email or password is incorrect.')).toBeInTheDocument();
  });

  it('maps server field errors onto the matching inputs', async () => {
    hoisted.loginMutateAsync.mockRejectedValueOnce(
      new AppError({
        kind: 'validation',
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        status: 400,
        fieldErrors: { email: 'Server says no' },
      }),
    );
    render(<LoginForm nextPath="/" />);

    await userEvent.type(field('Email'), 'ada@example.com');
    await userEvent.type(field('Password'), 'analytical1');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Server says no')).toBeInTheDocument();
  });
});

describe('RegisterForm', () => {
  it('blocks submission when the passwords do not match', async () => {
    render(<RegisterForm />);

    await userEvent.type(field('Full name'), 'Ada Lovelace');
    await userEvent.type(field('Email'), 'ada@example.com');
    await userEvent.type(field('Password'), 'analytical1');
    await userEvent.type(field('Confirm password'), 'different1');
    await userEvent.click(screen.getByRole('checkbox'));
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument();
    expect(hoisted.registerMutateAsync).not.toHaveBeenCalled();
  });

  it('shows the password strength as the user types', async () => {
    render(<RegisterForm />);
    await userEvent.type(field('Password'), 'Correct-Horse-9');
    expect(screen.getByText('Strong')).toBeInTheDocument();
  });

  it('reports a duplicate email on the email field', async () => {
    hoisted.registerMutateAsync.mockRejectedValueOnce(
      new AppError({ kind: 'conflict', code: 'CONFLICT', message: 'Conflict', status: 409 }),
    );
    render(<RegisterForm />);

    await userEvent.type(field('Full name'), 'Ada');
    await userEvent.type(field('Email'), 'ada@example.com');
    await userEvent.type(field('Password'), 'analytical1');
    await userEvent.type(field('Confirm password'), 'analytical1');
    await userEvent.click(screen.getByRole('checkbox'));
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(
      await screen.findByText('An account with this email already exists'),
    ).toBeInTheDocument();
  });
});
