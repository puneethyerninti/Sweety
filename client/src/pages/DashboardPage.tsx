import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Calendar, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ActivityChart } from '../components/ActivityChart';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { FourMoments } from '../components/FourMoments';
import { CountUpNumber } from '../components/motion/CountUpNumber';
import { DashboardSkeleton } from '../components/motion/EditorialSkeleton';
import { SplitHeadline } from '../components/motion/SplitHeadline';
import { ReadingModal } from '../components/ReadingModal';
import { EmptyState, ErrorBanner } from '../components/StateViews';
import { useToast } from '../components/Toast';
import { WeekStrip } from '../components/WeekStrip';
import { useCurrentUser } from '../hooks/useAuth';
import { useDeleteReading } from '../hooks/useReadings';
import { useReports } from '../hooks/useReports';
import { SLOT_META } from '../lib/constants';
import {
  formatDayWithWeekday,
  formatReadableDate,
  formatRelativeDayLabel,
  getGreetingForTimezone,
  getTodayYMD,
  shiftYMD,
} from '../lib/dates';
import type { Reading, ReadingSlot } from '../types';

export function DashboardPage() {
  const { data: user } = useCurrentUser();
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayYMD());
  const { data: report, isLoading, isError, error, refetch } = useReports(selectedDate);
  const deleteMutation = useDeleteReading();
  const { showToast } = useToast();

  const [modalState, setModalState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    slot: ReadingSlot;
    reading: Reading | null;
  }>({
    open: false,
    mode: 'create',
    slot: 'morning',
    reading: null,
  });

  const [deletingReading, setDeletingReading] = useState<Reading | null>(null);

  const today = getTodayYMD();
  const isToday = selectedDate >= today;
  const firstName = user?.name.split(/\s+/)[0] || 'there';
  const greeting = getGreetingForTimezone();

  const openAddModal = (slot: ReadingSlot = 'morning') => {
    setModalState({ open: true, mode: 'create', slot, reading: null });
  };

  const openEditModal = (reading: Reading) => {
    setModalState({ open: true, mode: 'edit', slot: reading.slot, reading });
  };

  const handleConfirmDelete = async () => {
    if (!deletingReading) return;
    try {
      await deleteMutation.mutateAsync(deletingReading.id);
      showToast('Reading deleted.');
      setDeletingReading(null);
    } catch {
      showToast('Could not delete reading. Please try again.', 'error');
    }
  };

  const daily = report?.daily;

  return (
    <div className="space-y-6">
      {/* Hero Botanical Journal Instrument */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl bg-forest p-6 text-ivory shadow-[var(--shadow-elevated)] sm:p-8"
      >
        {/* Subtle concentric line geometry */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full border border-ivory/[0.07]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full border border-[#C85F47]/15"
        />

        {/* Top Header Row inside Hero */}
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="font-mono-meta text-[11px] font-medium tracking-[0.14em] text-[#A9C0B0] uppercase">
              {formatDayWithWeekday(selectedDate)}
            </p>
            <SplitHeadline
              text={`${greeting}, ${firstName}`}
              className="font-display mt-2 text-3xl font-normal tracking-tight text-ivory sm:text-[2.45rem]"
            />
            <p className="mt-1.5 text-sm text-[#C4D6CA]">
              A little more clarity, every day.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Dark Botanical Date Navigator */}
            <div className="inline-flex items-center rounded-full border border-ivory/20 bg-ivory/[0.08] p-1">
              <button
                type="button"
                onClick={() => setSelectedDate(shiftYMD(selectedDate, -1))}
                aria-label="Previous day"
                className="rounded-full p-2 text-[#DCE7DF] transition-colors hover:bg-ivory/15 hover:text-ivory"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <label className="relative flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-ivory transition-colors hover:bg-ivory/10">
                <Calendar className="h-3.5 w-3.5 text-[#E6A391]" />
                <span className="tabular-nums whitespace-nowrap">
                  {formatRelativeDayLabel(selectedDate)}
                </span>
                <input
                  type="date"
                  aria-label="Select date"
                  value={selectedDate}
                  max={today}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val && val <= today) setSelectedDate(val);
                  }}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  const next = shiftYMD(selectedDate, 1);
                  if (next <= today) setSelectedDate(next);
                }}
                disabled={isToday}
                aria-label="Next day"
                className="rounded-full p-2 text-[#DCE7DF] transition-colors hover:bg-ivory/15 hover:text-ivory disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {!isToday && (
              <button
                type="button"
                onClick={() => setSelectedDate(today)}
                className="rounded-full border border-ivory/20 bg-ivory/10 px-3.5 py-2 text-xs font-medium text-[#E8F0EA] transition-colors hover:bg-ivory/20"
              >
                Back to today
              </button>
            )}

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => openAddModal('morning')}
              className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-4 py-2 text-xs font-semibold text-forest shadow-sm transition-colors hover:bg-[#EFEAE0]"
            >
              <Plus className="h-3.5 w-3.5" />
              Log reading
            </motion.button>
          </div>
        </div>

        {/* Bottom Asymmetric Split: Daily Metric Instrument + 7-Day Calendar Ribbon */}
        <div className="relative z-10 mt-7 grid grid-cols-1 gap-6 border-t border-ivory/12 pt-6 lg:grid-cols-[1.05fr_1fr] lg:items-end">
          {/* Daily Summary Readout */}
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono-meta text-[10px] tracking-[0.14em] text-[#A9C0B0] uppercase">
                Daily Average
              </p>
              <div className="mt-1.5 flex items-baseline gap-2">
                {daily && daily.average !== null ? (
                  <>
                    <CountUpNumber
                      value={daily.average}
                      decimals={1}
                      className="font-display text-5xl leading-none font-normal tracking-tight text-ivory"
                    />
                    <span className="font-mono-meta text-xs text-[#B9CFC0]">mg/dl</span>
                  </>
                ) : (
                  <span className="font-display text-4xl leading-none text-ivory/50">—</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-5 border-l border-ivory/15 pl-5">
              <div>
                <p className="font-mono-meta text-[10px] tracking-wider text-[#A9C0B0] uppercase">
                  Lowest
                </p>
                <p className="mt-1 font-display text-2xl font-medium text-ivory tabular-nums">
                  {daily && daily.lowest !== null ? (
                    <CountUpNumber value={daily.lowest} />
                  ) : (
                    '—'
                  )}
                </p>
              </div>
              <div>
                <p className="font-mono-meta text-[10px] tracking-wider text-[#A9C0B0] uppercase">
                  Highest
                </p>
                <p className="mt-1 font-display text-2xl font-medium text-ivory tabular-nums">
                  {daily && daily.highest !== null ? (
                    <CountUpNumber value={daily.highest} />
                  ) : (
                    '—'
                  )}
                </p>
              </div>
              <div>
                <p className="font-mono-meta text-[10px] tracking-wider text-[#A9C0B0] uppercase">
                  Moments
                </p>
                <p className="mt-1 font-display text-2xl font-medium text-[#E6A391] tabular-nums">
                  {daily ? `${daily.count}/4` : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive 7-day Calendar Ribbon */}
          <div>
            <WeekStrip selectedDate={selectedDate} onSelectDate={setSelectedDate} />
          </div>
        </div>
      </motion.section>

      {isLoading ? (
        <DashboardSkeleton />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Could not load your dashboard.'}
          onRetry={() => void refetch()}
        />
      ) : report && daily ? (
        <>
          {/* Signature Feature: Four Moments */}
          <FourMoments
            readings={daily.readings}
            selectedDate={selectedDate}
            dailyAverage={daily.average}
            onAdd={openAddModal}
            onEdit={openEditModal}
            onDelete={setDeletingReading}
          />

          {/* Reading Activity Spline + Period Snapshot */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.6fr_1fr]">
            <motion.section
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="sweety-card p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono-meta text-[10px] tracking-[0.14em] text-ink-muted uppercase">
                    14-Day Trajectory
                  </p>
                  <h2 className="font-display mt-1 text-xl font-medium text-ink">
                    Reading activity
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Hover to inspect daily averages · click any point to jump to that day
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
                  <span className="h-2 w-2 rounded-full bg-coral" />
                  Selected day
                </span>
              </div>
              <div className="mt-5">
                <ActivityChart
                  points={report.trend}
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                />
              </div>
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="sweety-card flex flex-col justify-between p-6 sm:p-7"
            >
              <div>
                <p className="font-mono-meta text-[10px] tracking-[0.14em] text-ink-muted uppercase">
                  Period Averages
                </p>
                <h2 className="font-display mt-1 text-xl font-medium text-ink">
                  Broader context
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Aggregated directly from PostgreSQL
                </p>

                <div className="mt-5 divide-y divide-line rounded-2xl border border-line bg-ivory/65">
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-meta text-[11px] font-medium text-ink-muted uppercase">
                        Month-to-date
                      </span>
                      <span className="font-mono-meta text-[11px] text-ink-muted">
                        {report.monthToDate.count}{' '}
                        {report.monthToDate.count === 1 ? 'entry' : 'entries'}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        {report.monthToDate.average !== null ? (
                          <>
                            <CountUpNumber
                              value={report.monthToDate.average}
                              decimals={1}
                              className="font-display text-3xl font-medium text-ink"
                            />
                            <span className="font-mono-meta text-[11px] text-ink-muted">
                              mg/dl
                            </span>
                          </>
                        ) : (
                          <span className="font-display text-3xl font-medium text-ink-muted">
                            —
                          </span>
                        )}
                      </div>
                      {report.monthToDate.lowest !== null &&
                        report.monthToDate.highest !== null && (
                          <span className="font-mono-meta text-[11px] text-ink-secondary">
                            {report.monthToDate.lowest}–{report.monthToDate.highest}
                          </span>
                        )}
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-meta text-[11px] font-medium text-ink-muted uppercase">
                        {report.monthly.label}
                      </span>
                      <span className="font-mono-meta text-[11px] text-ink-muted">
                        {report.monthly.count}{' '}
                        {report.monthly.count === 1 ? 'entry' : 'entries'}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        {report.monthly.average !== null ? (
                          <>
                            <CountUpNumber
                              value={report.monthly.average}
                              decimals={1}
                              className="font-display text-3xl font-medium text-ink"
                            />
                            <span className="font-mono-meta text-[11px] text-ink-muted">
                              mg/dl
                            </span>
                          </>
                        ) : (
                          <span className="font-display text-3xl font-medium text-ink-muted">
                            —
                          </span>
                        )}
                      </div>
                      {report.monthly.lowest !== null &&
                        report.monthly.highest !== null && (
                          <span className="font-mono-meta text-[11px] text-ink-secondary">
                            {report.monthly.lowest}–{report.monthly.highest}
                          </span>
                        )}
                    </div>
                  </div>
                </div>
              </div>

              <Link
                to={`/reports?date=${encodeURIComponent(selectedDate)}`}
                className="group mt-5 inline-flex items-center justify-between rounded-xl bg-sage px-4 py-3 text-sm font-semibold text-forest transition-colors hover:bg-sage-strong"
              >
                Open detailed reports
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.section>
          </div>

          {daily.count === 0 && (
            <EmptyState
              title={`No readings logged for ${formatReadableDate(selectedDate)}`}
              description="Start with your Morning (fasting) moment or pick any slot above. Your summary updates immediately once you record an entry."
              action={
                <button
                  type="button"
                  onClick={() => openAddModal('morning')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-forest-hover"
                >
                  <Plus className="h-4 w-4" />
                  Add first reading
                </button>
              }
            />
          )}
        </>
      ) : null}

      <ReadingModal
        open={modalState.open}
        mode={modalState.mode}
        initialDate={selectedDate}
        initialSlot={modalState.slot}
        reading={modalState.reading}
        onClose={() => setModalState((prev) => ({ ...prev, open: false }))}
      />

      <ConfirmDialog
        open={Boolean(deletingReading)}
        title="Delete this reading?"
        description={
          deletingReading
            ? `This will permanently remove your ${SLOT_META[deletingReading.slot].label} reading (${deletingReading.value} mg/dl) from ${formatReadableDate(deletingReading.date)}.`
            : ''
        }
        isLoading={deleteMutation.isPending}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeletingReading(null)}
      />
    </div>
  );
}
