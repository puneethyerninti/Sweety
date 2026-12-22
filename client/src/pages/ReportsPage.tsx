import { useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, CalendarRange, Clock } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DateNavigator } from '../components/DateNavigator';
import { CountUpNumber } from '../components/motion/CountUpNumber';
import { ReportsSkeleton } from '../components/motion/EditorialSkeleton';
import { RangeTrack } from '../components/motion/RangeTrack';
import { SplitHeadline } from '../components/motion/SplitHeadline';
import { EmptyState, ErrorBanner } from '../components/StateViews';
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

  const monthDelta =
    report &&
    report.monthToDate.average !== null &&
    report.monthly.average !== null
      ? Number((report.monthToDate.average - report.monthly.average).toFixed(1))
      : null;

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-meta text-[11px] font-medium tracking-[0.14em] text-coral uppercase">
            Analytical Dossier
          </p>
          <SplitHeadline
            text="Reports"
            className="font-display mt-1 text-3xl font-medium tracking-tight text-ink sm:text-[2.3rem]"
          />
          <p className="mt-1 text-sm text-ink-secondary">
            Daily, month-to-date, and previous calendar month aggregates from PostgreSQL.
          </p>
        </div>

        <DateNavigator date={selectedDate} onChange={handleDateChange} compact />
      </header>

      {isLoading ? (
        <ReportsSkeleton />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Could not load reports.'}
          onRetry={() => void refetch()}
        />
      ) : report ? (
        <div className="space-y-7">
          {/* Unified 3-Period Comparative Strip */}
          <motion.section
            aria-label="Three-period overview comparison"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 overflow-hidden rounded-3xl border border-line bg-paper shadow-[var(--shadow-card)] md:grid-cols-3 md:divide-x md:divide-line"
          >
            {/* Daily column */}
            <div className="bg-forest p-6 text-ivory">
              <div className="flex items-center justify-between">
                <span className="font-mono-meta text-[10px] tracking-[0.14em] text-[#A9C0B0] uppercase">
                  Daily
                </span>
                <span className="font-mono-meta text-[11px] text-[#DCE7DF]">
                  {report.daily.count} {report.daily.count === 1 ? 'entry' : 'entries'}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#B9CFC0]">
                {formatReadableDate(report.daily.date)}
              </p>
              <div className="mt-4 flex items-baseline gap-1.5">
                {report.daily.average !== null ? (
                  <>
                    <CountUpNumber
                      value={report.daily.average}
                      decimals={1}
                      className="font-display text-4xl font-normal text-ivory"
                    />
                    <span className="font-mono-meta text-[11px] text-[#B9CFC0]">mg/dl avg</span>
                  </>
                ) : (
                  <span className="font-display text-4xl text-ivory/45">—</span>
                )}
              </div>
              <p className="mt-3 font-mono-meta text-[11px] text-[#A9C0B0]">
                {report.daily.lowest !== null && report.daily.highest !== null
                  ? `Range ${report.daily.lowest}–${report.daily.highest} mg/dl`
                  : 'No readings logged'}
              </p>
            </div>

            {/* MTD column */}
            <div className="border-t border-line p-6 md:border-t-0">
              <div className="flex items-center justify-between">
                <span className="font-mono-meta text-[10px] tracking-[0.14em] text-ink-muted uppercase">
                  Month-to-date
                </span>
                <span className="font-mono-meta text-[11px] text-ink-muted">
                  {report.monthToDate.count}{' '}
                  {report.monthToDate.count === 1 ? 'entry' : 'entries'}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-secondary">
                {formatDateRange(report.monthToDate.startDate, report.monthToDate.endDate)}
              </p>
              <div className="mt-4 flex items-baseline gap-1.5">
                {report.monthToDate.average !== null ? (
                  <>
                    <CountUpNumber
                      value={report.monthToDate.average}
                      decimals={1}
                      className="font-display text-4xl font-normal text-ink"
                    />
                    <span className="font-mono-meta text-[11px] text-ink-muted">mg/dl avg</span>
                  </>
                ) : (
                  <span className="font-display text-4xl text-ink-muted/60">—</span>
                )}
              </div>
              <p className="mt-3 font-mono-meta text-[11px] text-ink-muted">
                {report.monthToDate.lowest !== null && report.monthToDate.highest !== null
                  ? `Range ${report.monthToDate.lowest}–${report.monthToDate.highest} mg/dl`
                  : 'No readings logged'}
              </p>
            </div>

            {/* Previous Month column */}
            <div className="border-t border-line bg-ivory/45 p-6 md:border-t-0">
              <div className="flex items-center justify-between">
                <span className="font-mono-meta text-[10px] tracking-[0.14em] text-coral uppercase">
                  Monthly (Previous)
                </span>
                <span className="font-mono-meta text-[11px] text-ink-muted">
                  {report.monthly.count} {report.monthly.count === 1 ? 'entry' : 'entries'}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-secondary">
                {formatDateRange(report.monthly.startDate, report.monthly.endDate)}
              </p>
              <div className="mt-4 flex items-baseline gap-1.5">
                {report.monthly.average !== null ? (
                  <>
                    <CountUpNumber
                      value={report.monthly.average}
                      decimals={1}
                      className="font-display text-4xl font-normal text-ink"
                    />
                    <span className="font-mono-meta text-[11px] text-ink-muted">mg/dl avg</span>
                  </>
                ) : (
                  <span className="font-display text-4xl text-ink-muted/60">—</span>
                )}
              </div>
              <p className="mt-3 font-mono-meta text-[11px] text-ink-muted">
                {report.monthly.lowest !== null && report.monthly.highest !== null
                  ? `Range ${report.monthly.lowest}–${report.monthly.highest} mg/dl`
                  : 'No readings logged'}
              </p>
            </div>
          </motion.section>

          {/* 1. Daily Report Detail */}
          <motion.section
            aria-labelledby="daily-report-heading"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="sweety-card p-6 sm:p-7"
          >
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
              <span className="rounded-full bg-sage px-3 py-1 font-mono-meta text-xs font-medium text-sage-ink">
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
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="sweety-inset p-4">
                    <p className="font-mono-meta text-[10px] text-ink-muted uppercase">Highest</p>
                    <p className="mt-1 font-display text-2xl font-medium text-ink tabular-nums">
                      {report.daily.highest} <span className="font-mono-meta text-[11px] text-ink-muted">mg/dl</span>
                    </p>
                  </div>
                  <div className="sweety-inset p-4">
                    <p className="font-mono-meta text-[10px] text-ink-muted uppercase">Lowest</p>
                    <p className="mt-1 font-display text-2xl font-medium text-ink tabular-nums">
                      {report.daily.lowest} <span className="font-mono-meta text-[11px] text-ink-muted">mg/dl</span>
                    </p>
                  </div>
                  <div className="rounded-2xl border border-forest bg-forest p-4 text-ivory">
                    <p className="font-mono-meta text-[10px] text-[#B9CFC0] uppercase">Average</p>
                    <p className="mt-1 font-display text-2xl font-medium tabular-nums">
                      {report.daily.average?.toFixed(1)}{' '}
                      <span className="font-mono-meta text-[11px] text-[#B9CFC0]">mg/dl</span>
                    </p>
                  </div>
                  <div className="rounded-2xl border border-sage-strong bg-sage p-4">
                    <p className="font-mono-meta text-[10px] text-sage-ink uppercase">Count</p>
                    <p className="mt-1 font-display text-2xl font-medium text-forest tabular-nums">
                      {report.daily.count}{' '}
                      <span className="font-mono-meta text-[11px] text-sage-ink">entries</span>
                    </p>
                  </div>
                </div>

                {report.daily.lowest !== null &&
                  report.daily.highest !== null &&
                  report.daily.average !== null && (
                    <RangeTrack
                      low={report.daily.lowest}
                      high={report.daily.highest}
                      average={report.daily.average}
                      label="Daily span"
                    />
                  )}

                <div className="mt-6 overflow-hidden rounded-2xl border border-line">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-ivory font-mono-meta text-[10px] tracking-wider text-ink-muted uppercase">
                      <tr>
                        <th className="px-4 py-3">Time slot</th>
                        <th className="hidden px-4 py-3 sm:table-cell">Calendar date</th>
                        <th className="px-4 py-3 text-right">Reading</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/80 bg-paper">
                      {report.daily.readings.map((r) => (
                        <tr key={r.id} className="transition-colors hover:bg-ivory/45">
                          <td className="px-4 py-3.5 font-medium text-ink">
                            {SLOT_META[r.slot].label}
                          </td>
                          <td className="hidden px-4 py-3.5 font-mono-meta text-xs text-ink-secondary sm:table-cell">
                            {formatReadableDate(r.date)}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <span className="font-display text-lg font-medium text-forest tabular-nums">
                              {r.value}
                            </span>
                            <span className="ml-1 font-mono-meta text-[11px] text-ink-muted">
                              mg/dl
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </motion.section>

          {/* 2 & 3. Month-to-date & Previous Month Side-by-Side Dossiers */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Month-to-date */}
            <motion.section
              aria-labelledby="mtd-report-heading"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="sweety-card flex flex-col justify-between p-6 sm:p-7"
            >
              <div>
                <div className="flex items-start justify-between gap-3 border-b border-line pb-5">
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
                  <span className="rounded-full bg-sand px-3 py-1 font-mono-meta text-xs font-medium text-ink-secondary">
                    {report.monthToDate.count}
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
                  <>
                    <div className="mt-6 grid grid-cols-2 gap-3">
                      <div className="sweety-inset p-4">
                        <p className="font-mono-meta text-[10px] text-ink-muted uppercase">Average</p>
                        <p className="mt-1 font-display text-2xl font-medium text-forest tabular-nums">
                          {report.monthToDate.average?.toFixed(1)}{' '}
                          <span className="font-mono-meta text-[11px] text-ink-muted">mg/dl</span>
                        </p>
                      </div>
                      <div className="sweety-inset p-4">
                        <p className="font-mono-meta text-[10px] text-ink-muted uppercase">Readings</p>
                        <p className="mt-1 font-display text-2xl font-medium text-ink tabular-nums">
                          {report.monthToDate.count}{' '}
                          <span className="font-mono-meta text-[11px] text-ink-muted">entries</span>
                        </p>
                      </div>
                      <div className="sweety-inset p-4">
                        <p className="font-mono-meta text-[10px] text-ink-muted uppercase">Highest</p>
                        <p className="mt-1 font-display text-2xl font-medium text-ink tabular-nums">
                          {report.monthToDate.highest}{' '}
                          <span className="font-mono-meta text-[11px] text-ink-muted">mg/dl</span>
                        </p>
                      </div>
                      <div className="sweety-inset p-4">
                        <p className="font-mono-meta text-[10px] text-ink-muted uppercase">Lowest</p>
                        <p className="mt-1 font-display text-2xl font-medium text-ink tabular-nums">
                          {report.monthToDate.lowest}{' '}
                          <span className="font-mono-meta text-[11px] text-ink-muted">mg/dl</span>
                        </p>
                      </div>
                    </div>

                    {report.monthToDate.lowest !== null &&
                      report.monthToDate.highest !== null &&
                      report.monthToDate.average !== null && (
                        <RangeTrack
                          low={report.monthToDate.lowest}
                          high={report.monthToDate.highest}
                          average={report.monthToDate.average}
                          label="Month-to-date span"
                        />
                      )}
                  </>
                )}
              </div>

              {monthDelta !== null && (
                <p className="mt-4 font-mono-meta text-[11px] text-ink-muted">
                  MTD average is {monthDelta > 0 ? `+${monthDelta}` : monthDelta} mg/dl vs{' '}
                  {report.monthly.label}
                </p>
              )}
            </motion.section>

            {/* Previous Month */}
            <motion.section
              aria-labelledby="monthly-report-heading"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="sweety-card flex flex-col justify-between p-6 sm:p-7"
            >
              <div>
                <div className="flex items-start justify-between gap-3 border-b border-line pb-5">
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
                  <span className="rounded-full bg-sand px-3 py-1 font-mono-meta text-xs font-medium text-ink-secondary">
                    {report.monthly.count}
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
                  <>
                    <div className="mt-6 grid grid-cols-2 gap-3">
                      <div className="sweety-inset p-4">
                        <p className="font-mono-meta text-[10px] text-ink-muted uppercase">Average</p>
                        <p className="mt-1 font-display text-2xl font-medium text-forest tabular-nums">
                          {report.monthly.average?.toFixed(1)}{' '}
                          <span className="font-mono-meta text-[11px] text-ink-muted">mg/dl</span>
                        </p>
                      </div>
                      <div className="sweety-inset p-4">
                        <p className="font-mono-meta text-[10px] text-ink-muted uppercase">Readings</p>
                        <p className="mt-1 font-display text-2xl font-medium text-ink tabular-nums">
                          {report.monthly.count}{' '}
                          <span className="font-mono-meta text-[11px] text-ink-muted">entries</span>
                        </p>
                      </div>
                      <div className="sweety-inset p-4">
                        <p className="font-mono-meta text-[10px] text-ink-muted uppercase">Highest</p>
                        <p className="mt-1 font-display text-2xl font-medium text-ink tabular-nums">
                          {report.monthly.highest}{' '}
                          <span className="font-mono-meta text-[11px] text-ink-muted">mg/dl</span>
                        </p>
                      </div>
                      <div className="sweety-inset p-4">
                        <p className="font-mono-meta text-[10px] text-ink-muted uppercase">Lowest</p>
                        <p className="mt-1 font-display text-2xl font-medium text-ink tabular-nums">
                          {report.monthly.lowest}{' '}
                          <span className="font-mono-meta text-[11px] text-ink-muted">mg/dl</span>
                        </p>
                      </div>
                    </div>

                    {report.monthly.lowest !== null &&
                      report.monthly.highest !== null &&
                      report.monthly.average !== null && (
                        <RangeTrack
                          low={report.monthly.lowest}
                          high={report.monthly.highest}
                          average={report.monthly.average}
                          label={`${report.monthly.label} span`}
                        />
                      )}
                  </>
                )}
              </div>

              <p className="mt-4 font-mono-meta text-[11px] text-ink-muted">
                Full calendar boundaries · {report.timezone}
              </p>
            </motion.section>
          </div>
        </div>
      ) : null}
    </div>
  );
}
