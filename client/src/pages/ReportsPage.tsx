import { useState } from 'react';
import { CalendarDays, CalendarRange, Clock } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DateNavigator } from '../components/DateNavigator';
import { StatCard } from '../components/StatCard';
import { EmptyState, ErrorBanner, LoadingPanel } from '../components/StateViews';
import { useReports } from '../hooks/useReports';
import { SLOT_META } from '../lib/constants';
import {
  formatDateRange,
  formatReadableDate,
  getTodayYMD,
  isValidYMD,
} from '../lib/dates';

export function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = searchParams.get('date');
  const today = getTodayYMD();

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    initialParam && isValidYMD(initialParam) && initialParam <= today ? initialParam : today,
  );

  const handleDateChange = (nextDate: string) => {
    setSelectedDate(nextDate);
    setSearchParams({ date: nextDate }, { replace: true });
  };

  const { data: report, isLoading, isError, error, refetch } = useReports(selectedDate);

  return (
    <div className="space-y-8 animate-fade-in">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-coral uppercase">
            Summaries
          </p>
          <h1 className="font-display mt-1 text-3xl font-medium tracking-tight text-ink">
            Reports
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Accurate daily, month-to-date, and previous calendar month aggregates.
          </p>
        </div>

        <DateNavigator date={selectedDate} onChange={handleDateChange} compact />
      </header>

      {isLoading ? (
        <LoadingPanel label="Calculating your reports…" />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Could not load reports.'}
          onRetry={() => void refetch()}
        />
      ) : report ? (
        <div className="space-y-8">
          {/* 1. Daily Report */}
          <section aria-labelledby="daily-report-heading" className="sweety-card p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest text-ivory">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <h2
                    id="daily-report-heading"
                    className="font-display text-2xl font-medium text-ink"
                  >
                    Daily report
                  </h2>
                  <p className="mt-0.5 text-sm text-ink-secondary">
                    {formatReadableDate(report.daily.date)}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-sage px-3 py-1 text-xs font-medium text-sage-ink tabular-nums">
                {report.daily.count} {report.daily.count === 1 ? 'reading' : 'readings'}
              </span>
            </div>

            {report.daily.count === 0 ? (
              <div className="mt-6">
                <EmptyState
                  title="No readings on this date"
                  description={`There are no saved glucose entries for ${formatReadableDate(report.daily.date)}. Averages are only shown when readings exist.`}
                />
              </div>
            ) : (
              <>
                <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                  <StatCard label="Highest" value={report.daily.highest} />
                  <StatCard label="Lowest" value={report.daily.lowest} />
                  <StatCard
                    label="Average"
                    value={report.daily.average}
                    format="decimal"
                    tone="accent"
                  />
                  <StatCard
                    label="Readings"
                    value={report.daily.count}
                    unit="entries"
                    tone="sage"
                  />
                </div>

                <div className="mt-6 overflow-hidden rounded-xl border border-line">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-ivory text-xs font-medium text-ink-muted uppercase tracking-wide">
                      <tr>
                        <th className="px-4 py-3">Time slot</th>
                        <th className="hidden px-4 py-3 sm:table-cell">Date</th>
                        <th className="px-4 py-3 text-right">Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/80 bg-paper">
                      {report.daily.readings.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-3.5 font-medium text-ink">
                            {SLOT_META[r.slot].label}
                          </td>
                          <td className="hidden px-4 py-3.5 text-ink-secondary tabular-nums sm:table-cell">
                            {formatReadableDate(r.date)}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <span className="font-display tabular-nums text-lg font-medium text-forest">
                              {r.value}
                            </span>
                            <span className="ml-1 text-xs text-ink-muted">mg/dl</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          {/* 2. Month-to-date Report */}
          <section aria-labelledby="mtd-report-heading" className="sweety-card p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage text-forest">
                  <CalendarRange className="h-4 w-4" />
                </div>
                <div>
                  <h2
                    id="mtd-report-heading"
                    className="font-display text-2xl font-medium text-ink"
                  >
                    Month-to-date report
                  </h2>
                  <p className="mt-0.5 text-sm text-ink-secondary">
                    {formatDateRange(report.monthToDate.startDate, report.monthToDate.endDate)}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-sand px-3 py-1 text-xs font-medium text-ink-secondary tabular-nums">
                {report.monthToDate.count}{' '}
                {report.monthToDate.count === 1 ? 'reading' : 'readings'}
              </span>
            </div>

            {report.monthToDate.count === 0 ? (
              <div className="mt-6">
                <EmptyState
                  title="No month-to-date readings"
                  description={`No readings were logged between ${formatDateRange(report.monthToDate.startDate, report.monthToDate.endDate)}.`}
                />
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                <StatCard label="Highest" value={report.monthToDate.highest} />
                <StatCard label="Lowest" value={report.monthToDate.lowest} />
                <StatCard
                  label="Average"
                  value={report.monthToDate.average}
                  format="decimal"
                  tone="accent"
                />
                <StatCard
                  label="Readings"
                  value={report.monthToDate.count}
                  unit="entries"
                  tone="sage"
                />
              </div>
            )}
          </section>

          {/* 3. Monthly Report (Previous Calendar Month) */}
          <section aria-labelledby="monthly-report-heading" className="sweety-card p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-coral-soft text-coral">
                  <CalendarDays className="h-4 w-4" />
                </div>
                <div>
                  <h2
                    id="monthly-report-heading"
                    className="font-display text-2xl font-medium text-ink"
                  >
                    Monthly report
                  </h2>
                  <p className="mt-0.5 text-sm text-ink-secondary">
                    Previous full calendar month ·{' '}
                    {formatDateRange(report.monthly.startDate, report.monthly.endDate)}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-sand px-3 py-1 text-xs font-medium text-ink-secondary tabular-nums">
                {report.monthly.count} {report.monthly.count === 1 ? 'reading' : 'readings'}
              </span>
            </div>

            {report.monthly.count === 0 ? (
              <div className="mt-6">
                <EmptyState
                  title={`No readings in ${report.monthly.label}`}
                  description={`No readings were recorded during ${formatDateRange(report.monthly.startDate, report.monthly.endDate)}.`}
                />
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                <StatCard label="Highest" value={report.monthly.highest} />
                <StatCard label="Lowest" value={report.monthly.lowest} />
                <StatCard
                  label="Average"
                  value={report.monthly.average}
                  format="decimal"
                  tone="accent"
                />
                <StatCard
                  label="Readings"
                  value={report.monthly.count}
                  unit="entries"
                  tone="sage"
                />
              </div>
            )}
          </section>

          <p className="text-center text-xs text-ink-muted">
            All averages are rounded to one decimal place. Calendar dates use{' '}
            {report.timezone}. Sweety does not provide medical diagnoses or advice.
          </p>
        </div>
      ) : null}
    </div>
  );
}
