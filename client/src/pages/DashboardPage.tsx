import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ActivityChart } from '../components/ActivityChart';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DateNavigator } from '../components/DateNavigator';
import { FourMoments } from '../components/FourMoments';
import { CountUpNumber } from '../components/motion/CountUpNumber';
import { DashboardSkeleton } from '../components/motion/EditorialSkeleton';
import { SplitHeadline } from '../components/motion/SplitHeadline';
import { ReadingModal } from '../components/ReadingModal';
import { StatCard } from '../components/StatCard';
import { EmptyState, ErrorBanner } from '../components/StateViews';
import { useToast } from '../components/Toast';
import { useCurrentUser } from '../hooks/useAuth';
import { useDeleteReading } from '../hooks/useReadings';
import { useReports } from '../hooks/useReports';
import { SLOT_META } from '../lib/constants';
import {
  formatDayWithWeekday,
  formatReadableDate,
  getGreetingForTimezone,
  getTodayYMD,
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
    <div className="space-y-7">
      {/* Header row */}
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="text-xs font-medium text-ink-muted"
          >
            {formatDayWithWeekday(selectedDate)}
          </motion.p>
          <SplitHeadline
            text={`${greeting}, ${firstName}`}
            className="font-display mt-1.5 text-3xl font-medium tracking-tight text-ink sm:text-[2.25rem]"
          />
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.16 }}
            className="mt-1 text-sm text-ink-secondary"
          >
            A little more clarity, every day.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.12 }}
          className="flex flex-wrap items-center gap-2.5"
        >
          <DateNavigator date={selectedDate} onChange={setSelectedDate} />
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => openAddModal('morning')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-ivory shadow-[0_6px_16px_-8px_rgba(27,59,46,0.5)] transition-colors hover:bg-forest-hover"
          >
            <Plus className="h-4 w-4" />
            Log reading
          </motion.button>
        </motion.div>
      </header>

      {isLoading ? (
        <DashboardSkeleton />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Could not load your dashboard.'}
          onRetry={() => void refetch()}
        />
      ) : report && daily ? (
        <>
          {/* Daily Summary Metrics */}
          <section aria-label="Daily summary metrics" className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <StatCard
              label="Daily average"
              value={daily.average}
              format="decimal"
              tone="accent"
              delay={0.04}
              subtitle={daily.count === 0 ? 'No readings yet' : `${daily.count} recorded`}
            />
            <StatCard
              label="Highest"
              value={daily.highest}
              delay={0.08}
              subtitle={daily.count === 0 ? '—' : formatReadableDate(selectedDate)}
            />
            <StatCard
              label="Lowest"
              value={daily.lowest}
              delay={0.12}
              subtitle={daily.count === 0 ? '—' : formatReadableDate(selectedDate)}
            />
            <StatCard
              label="Readings logged"
              value={daily.count}
              unit="of 4"
              tone="sage"
              delay={0.16}
              subtitle={daily.count === 4 ? 'Day complete' : `${4 - daily.count} remaining`}
            />
          </section>

          {/* Signature Feature: Four Moments */}
          <FourMoments
            readings={daily.readings}
            selectedDate={selectedDate}
            onAdd={openAddModal}
            onEdit={openEditModal}
            onDelete={setDeletingReading}
          />

          {/* Reading Activity + Period Snapshot */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.55fr_1fr]">
            <motion.section
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="sweety-card p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-medium text-ink">
                    Reading activity
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    14-day daily averages · hover to inspect, click any point to jump to that day
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-2.5 py-1 text-[11px] font-medium text-sage-ink">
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
              transition={{ duration: 0.48, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="sweety-card flex flex-col justify-between p-6"
            >
              <div>
                <h2 className="font-display text-xl font-medium text-ink">Period overview</h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Calculated directly from your saved readings
                </p>

                <div className="mt-5 space-y-3.5">
                  <div className="rounded-xl border border-line bg-ivory/70 p-4 transition-colors hover:border-line-strong">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">
                        Month-to-date
                      </span>
                      <span className="text-xs text-ink-muted tabular-nums">
                        {report.monthToDate.count}{' '}
                        {report.monthToDate.count === 1 ? 'reading' : 'readings'}
                      </span>
                    </div>
                    <div className="mt-2 flex items-baseline gap-1.5">
                      {report.monthToDate.average !== null ? (
                        <>
                          <CountUpNumber
                            value={report.monthToDate.average}
                            decimals={1}
                            className="font-display text-2xl font-medium text-ink"
                          />
                          <span className="text-xs text-ink-muted">mg/dl avg</span>
                        </>
                      ) : (
                        <span className="font-display text-2xl font-medium text-ink-muted">
                          —
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-ivory/70 p-4 transition-colors hover:border-line-strong">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">
                        {report.monthly.label}
                      </span>
                      <span className="text-xs text-ink-muted tabular-nums">
                        {report.monthly.count}{' '}
                        {report.monthly.count === 1 ? 'reading' : 'readings'}
                      </span>
                    </div>
                    <div className="mt-2 flex items-baseline gap-1.5">
                      {report.monthly.average !== null ? (
                        <>
                          <CountUpNumber
                            value={report.monthly.average}
                            decimals={1}
                            className="font-display text-2xl font-medium text-ink"
                          />
                          <span className="text-xs text-ink-muted">mg/dl avg</span>
                        </>
                      ) : (
                        <span className="font-display text-2xl font-medium text-ink-muted">
                          —
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <Link
                to={`/reports?date=${encodeURIComponent(selectedDate)}`}
                className="group mt-5 inline-flex items-center justify-between rounded-xl border border-sage-strong bg-sage px-4 py-3 text-sm font-medium text-forest transition-colors hover:bg-sage-strong"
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
