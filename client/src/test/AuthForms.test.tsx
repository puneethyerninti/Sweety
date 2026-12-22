import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { ToastProvider } from '../components/Toast';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';

function renderRoute(ui: React.ReactElement, initialEntry = '/login') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  // Return 401 for /auth/me so auth pages stay rendered
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(
      JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Not signed in' } }),
      { status: 401, headers: { 'Content-Type': 'application/json' } },
    ),
  );
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter initialEntries={[initialEntry]}>{ui}</MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('Auth form validation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('validates empty login submission', async () => {
    const user = userEvent.setup();
    renderRoute(<LoginPage />, '/login');

    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText('Please enter your email address.')).toBeInTheDocument();
    expect(await screen.findByText('Please enter your password.')).toBeInTheDocument();
  });

  it('validates short password and invalid email on registration', async () => {
    const user = userEvent.setup();
    renderRoute(<RegisterPage />, '/register');

    await user.type(screen.getByLabelText(/full name/i), 'Aarav');
    await user.type(screen.getByLabelText(/email address/i), 'not-an-email');
    await user.type(screen.getByLabelText(/^password$/i), 'short');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(
      await screen.findByText('Password must be at least 8 characters long.'),
    ).toBeInTheDocument();
  });

  it('fills demo credentials in one click on login page', async () => {
    const user = userEvent.setup();
    renderRoute(<LoginPage />, '/login');

    await user.click(screen.getByRole('button', { name: /fill demo account/i }));
    expect(screen.getByLabelText(/email address/i)).toHaveValue('demo@sweety.journal');
    expect(screen.getByLabelText(/^password$/i)).toHaveValue('SweetyDemo123!');
  });
});
