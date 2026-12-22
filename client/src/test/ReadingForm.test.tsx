import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FourMoments } from '../components/FourMoments';
import { ReadingModal } from '../components/ReadingModal';
import { ToastProvider } from '../components/Toast';
import { getTodayYMD, shiftYMD } from '../lib/dates';
import type { Reading } from '../types';

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>{ui}</ToastProvider>
    </QueryClientProvider>,
  );
}

describe('ReadingModal validation and error handling', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/readings?') && (!init?.method || init.method === 'GET')) {
        return new Response(JSON.stringify({ readings: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ error: { code: 'MOCK', message: 'Unhandled' } }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    });
  });

  it('shows exact missing value message when submitted empty', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <ReadingModal
        open
        mode="create"
        initialDate="2026-10-15"
        initialSlot="morning"
        onClose={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: /save reading/i }));
    expect(await screen.findByText('Please enter a glucose value.')).toBeInTheDocument();
  });

  it('rejects out-of-range and decimal glucose values with exact error message', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <ReadingModal
        open
        mode="create"
        initialDate="2026-10-15"
        initialSlot="morning"
        onClose={vi.fn()}
      />,
    );

    const input = screen.getByLabelText(/glucose value/i);
    await user.type(input, '30');
    await user.click(screen.getByRole('button', { name: /save reading/i }));
    expect(await screen.findByText('Value must be between 40 and 600 mg/dl.')).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, '125.5');
    await user.click(screen.getByRole('button', { name: /save reading/i }));
    expect(await screen.findByText('Value must be between 40 and 600 mg/dl.')).toBeInTheDocument();
  });

  it('rejects future dates with exact error message', async () => {
    const user = userEvent.setup();
    const tomorrow = shiftYMD(getTodayYMD(), 1);
    renderWithProviders(
      <ReadingModal
        open
        mode="create"
        initialDate={getTodayYMD()}
        initialSlot="morning"
        onClose={vi.fn()}
      />,
    );

    const dateInput = screen.getByLabelText(/^date$/i);
    fireEvent.change(dateInput, { target: { value: tomorrow } });
    await user.type(screen.getByLabelText(/glucose value/i), '105');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(await screen.findByText('Date cannot be in the future.')).toBeInTheDocument();
  });

  it('displays backend duplicate slot error clearly', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (init?.method === 'POST') {
        return new Response(
          JSON.stringify({
            error: {
              code: 'DUPLICATE_SLOT',
              message: 'You already have an After lunch reading for this date.',
              fieldErrors: {
                slot: 'You already have an After lunch reading for this date.',
              },
            },
          }),
          { status: 409, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.includes('/readings?')) {
        return new Response(JSON.stringify({ readings: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('{}', { status: 404 });
    });

    renderWithProviders(
      <ReadingModal
        open
        mode="create"
        initialDate="2026-10-15"
        initialSlot="after_lunch"
        onClose={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText(/glucose value/i), '134');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    await waitFor(() => {
      const matches = screen.getAllByText(
        'You already have an After lunch reading for this date.',
      );
      expect(matches.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('shows max 4 readings per day notice when all four slots are already logged', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/readings?')) {
        return new Response(
          JSON.stringify({
            readings: [
              { id: '1', userId: 'u1', date: '2026-10-15', slot: 'morning', value: 92, createdAt: '', updatedAt: '' },
              { id: '2', userId: 'u1', date: '2026-10-15', slot: 'after_breakfast', value: 124, createdAt: '', updatedAt: '' },
              { id: '3', userId: 'u1', date: '2026-10-15', slot: 'after_lunch', value: 132, createdAt: '', updatedAt: '' },
              { id: '4', userId: 'u1', date: '2026-10-15', slot: 'after_dinner', value: 118, createdAt: '', updatedAt: '' },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('{}', { status: 404 });
    });

    renderWithProviders(
      <ReadingModal
        open
        mode="create"
        initialDate="2026-10-15"
        initialSlot="morning"
        onClose={vi.fn()}
      />,
    );

    expect(await screen.findByText('You can add only 4 readings per day.')).toBeInTheDocument();
  });
});

describe('FourMoments timeline', () => {
  it('shows recorded vs pending states and accurate completeness count', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    const readings: Reading[] = [
      {
        id: '1',
        userId: 'u1',
        date: '2026-10-15',
        slot: 'morning',
        value: 92,
        createdAt: '2026-10-15T02:00:00Z',
        updatedAt: '2026-10-15T02:00:00Z',
      },
      {
        id: '2',
        userId: 'u1',
        date: '2026-10-15',
        slot: 'after_lunch',
        value: 136,
        createdAt: '2026-10-15T08:00:00Z',
        updatedAt: '2026-10-15T08:00:00Z',
      },
    ];

    render(
      <FourMoments
        readings={readings}
        selectedDate="2026-10-15"
        onAdd={onAdd}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    expect(screen.getByText('2 of 4 moments recorded')).toBeInTheDocument();
    expect(screen.getByText('92')).toBeInTheDocument();
    expect(screen.getByText('136')).toBeInTheDocument();
    expect(screen.getAllByText('Recorded')).toHaveLength(2);
    expect(screen.getAllByText('Pending')).toHaveLength(2);

    const addButtons = screen.getAllByRole('button', { name: /add reading/i });
    await user.click(addButtons[0]);
    expect(onAdd).toHaveBeenCalledWith('after_breakfast');

    const editButtons = screen.getAllByRole('button', { name: /edit/i });
    await user.click(editButtons[0]);
    expect(onEdit).toHaveBeenCalledWith(readings[0]);
  });
});
