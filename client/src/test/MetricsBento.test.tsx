import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MetricsBento } from '../components/MetricsBento';
import { ThemeProvider } from '../components/ThemeProvider';
import type { ReportsResponse } from '../types';

const SAMPLE_REPORT: ReportsResponse = {
  selectedDate: '2026-10-15',
  timezone: 'Asia/Kolkata',
  daily: {
    date: '2026-10-15',
    highest: 142,
    lowest: 92,
    average: 117.0,
    count: 2,
    readings: [],
  },
  monthToDate: {
    startDate: '2026-10-01',
    endDate: '2026-10-15',
    label: 'October 2026',
    highest: 158,
    lowest: 86,
    average: 119.4,
    count: 18,
  },
  monthly: {
    startDate: '2026-09-01',
    endDate: '2026-09-30',
    label: 'September 2026',
    highest: 164,
    lowest: 88,
    average: 121.8,
    count: 42,
  },
  trend: [
    { date: '2026-10-13', average: 114.5, count: 3 },
    { date: '2026-10-14', average: 120.2, count: 4 },
    { date: '2026-10-15', average: 117.0, count: 2 },
  ],
};

describe('MetricsBento (MagicBento integration)', () => {
  it('renders live daily, span, trajectory, MTD, and previous month metrics', async () => {
    const user = userEvent.setup();
    const onSelectDate = vi.fn();
    const onOpenReports = vi.fn();

    render(
      <ThemeProvider defaultTheme="dark">
        <MetricsBento
          report={SAMPLE_REPORT}
          selectedDate="2026-10-15"
          onSelectDate={onSelectDate}
          onOpenReports={onOpenReports}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText('Daily Average')).toBeInTheDocument();
    expect(screen.getByText('117.0')).toBeInTheDocument();
    expect(screen.getByText('2/4 moments')).toBeInTheDocument();
    expect(screen.getByText('Daily Span')).toBeInTheDocument();
    expect(screen.getByText('50 mg/dl spread')).toBeInTheDocument();
    expect(screen.getByText('14-Day Trajectory')).toBeInTheDocument();
    expect(screen.getByText('Month-to-Date')).toBeInTheDocument();
    expect(screen.getByText('119.4')).toBeInTheDocument();
    expect(screen.getByText('September 2026')).toBeInTheDocument();
    expect(screen.getByText('121.8')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Previous Month Report/i }));
    expect(onOpenReports).toHaveBeenCalledTimes(1);
  });
});
