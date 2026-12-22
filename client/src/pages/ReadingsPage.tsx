import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Filter, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ReadingsSkeleton } from '../components/motion/EditorialSkeleton';
import { SplitHeadline } from '../components/motion/SplitHeadline';
import { ReadingModal } from '../components/ReadingModal';
import { EmptyState, ErrorBanner } from '../components/StateViews';
import { useToast } from '../components/Toast';
import { useDeleteReading, useReadings } from '../hooks/useReadings';
import { SLOT_LIST, SLOT_META } from '../lib/constants';
import { formatDayWithWeekday, formatReadableDate, getTodayYMD, shiftYMD } from '../lib/dates';
import type { Reading, ReadingSlot } from '../types';

const SLOT_FILTER_TABS: Array<{ key: ReadingSlot | ''; label: string }> = [
  { key: '', label: 'All moments' },
  { key: 'morning', label: 'Morning' },
  { key: 'after_breakfast', label: 'Breakfast' },
  { key: 'after_lunch', label: 'Lunch' },
  { key: 'after_dinner', label: 'Dinner' },
];

export function ReadingsPage() {
  const today = getTodayYMD();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [slotFilter, setSlotFilter] = useState<ReadingSlot | ''>('');

  const {
    data: readings = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useReadings({
    from: fromDate || undefined,
    to: toDate || undefined,
    slot: slotFilter || undefined,
  });

  const deleteMutation = useDeleteReading();
  const { showToast } = useToast();

  const [modalState, setModalState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    reading: Reading | null;
  }>({
    open: false,
    mode: 'create',
    reading: null,
  });

  const [deletingReading, setDeletingReading] = useState<Reading | null>(null);

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, Reading[]>();
    for (const r of readings) {
      const existing = groups.get(r.date) ?? [];
      existing.push(r);
      groups.set(r.date, existing);
    }
    return Array.from(groups.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [readings]);

  const hasActiveFilters = Boolean(fromDate || toDate || slotFilter);

  const clearFilters = () => {
    setFromDate('');
    setToDate('');
    setSlotFilter('');
  };

  const applyPreset = (preset: 'all' | '7d' | '30d' | 'month') => {
    if (preset === 'all') {
      setFromDate('');
      setToDate('');
    } else if (preset === '7d') {
      setFromDate(shiftYMD(today, -6));
      setToDate(today);
    } else if (preset === '30d') {
      setFromDate(shiftYMD(today, -29));
      setToDate(today);
    } else {
      const [y, m] = today.split('-');
      setFromDate(`${y}-${m}-01`);
      setToDate(today);
    }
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

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-coral uppercase">
            Journal Log
          </p>
          <SplitHeadline
            text="Readings"
            className="font-display mt-1 text-3xl font-medium tracking-tight text-ink sm:text-[2.2rem]"
          />
          <p className="mt-1 text-sm text-ink-secondary">
            Browse, filter, add, edit, or remove any blood glucose entry.
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => setModalState({ open: true, mode: 'create', reading: null })}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-ivory shadow-[0_6px_16px_-8px_rgba(27,59,46,0.5)] transition-colors hover:bg-forest-hover"
        >
          <Plus className="h-4 w-4" />
          Add reading
        </motion.button>
      </header>

      {/* Filters */}
      <motion.section
        aria-label="Filter readings"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="sweety-card space-y-4 p-4 sm:p-5"
      >
        {/* Segmented slot filter tabs with animated layoutId pill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter by time slot"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-line bg-ivory p-1"
          >
            {SLOT_FILTER_TABS.map((tab) => {
              const active = slotFilter === tab.key;
              return (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSlotFilter(tab.key)}
                  className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active ? 'text-ivory' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="slot-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-forest"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['7d', 'Last 7 days'],
                ['30d', 'Last 30 days'],
                ['month', 'This month'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => applyPreset(id)}
                className="rounded-lg border border-line bg-ivory/60 px-2.5 py-1.5 text-[11px] font-medium text-ink-secondary transition-colors hover:border-sage-strong hover:bg-sage hover:text-forest"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Date inputs + accessible slot select fallback */}
        <div className="grid grid-cols-1 gap-3 border-t border-line/70 pt-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
          <div>
            <label htmlFor="filter-from" className="block text-xs font-medium text-ink-muted">
              From date
            </label>
            <input
              id="filter-from"
              type="date"
              value={fromDate}
              max={toDate || today}
              onChange={(e) => setFromDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-ivory/60 px-3 py-2 text-sm text-ink tabular-nums focus:bg-paper"
            />
          </div>

          <div>
            <label htmlFor="filter-to" className="block text-xs font-medium text-ink-muted">
              To date
            </label>
            <input
              id="filter-to"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              max={today}
              onChange={(e) => setToDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-ivory/60 px-3 py-2 text-sm text-ink tabular-nums focus:bg-paper"
            />
          </div>

          <div>
            <label htmlFor="filter-slot" className="block text-xs font-medium text-ink-muted">
              Time slot
            </label>
            <select
              id="filter-slot"
              value={slotFilter}
              onChange={(e) => setSlotFilter(e.target.value as ReadingSlot | '')}
              className="mt-1.5 w-full rounded-xl border border-line bg-ivory/60 px-3 py-2 text-sm text-ink focus:bg-paper"
            >
              <option value="">All moments</option>
              {SLOT_LIST.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-xl border border-line bg-paper px-3.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-sand hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-ink-muted">
          <Filter className="h-3.5 w-3.5" />
          <span className="tabular-nums">
            Showing {readings.length} {readings.length === 1 ? 'reading' : 'readings'}
            {groupedByDate.length > 0 &&
              ` across ${groupedByDate.length} ${groupedByDate.length === 1 ? 'day' : 'days'}`}
          </span>
        </div>
      </motion.section>

      {/* Content */}
      {isLoading ? (
        <ReadingsSkeleton />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Unable to fetch readings.'}
          onRetry={() => void refetch()}
        />
      ) : readings.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching readings' : 'Your journal is empty'}
          description={
            hasActiveFilters
              ? 'Try widening your date range or clearing the slot filter to see more entries.'
              : 'Record your first blood glucose reading to begin building your personal log.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-medium text-ink hover:bg-sand"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setModalState({ open: true, mode: 'create', reading: null })}
                className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-ivory hover:bg-forest-hover"
              >
                <Plus className="h-4 w-4" />
                Add reading
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {groupedByDate.map(([date, dayReadings]) => {
              const vals = dayReadings.map((r) => r.value);
              const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
              const min = Math.min(...vals);
              const max = Math.max(...vals);

              return (
                <motion.section
                  key={date}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                  className="sweety-card overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-ivory/80 px-5 py-3">
                    <h2 className="text-sm font-semibold text-ink">
                      {formatDayWithWeekday(date)}
                    </h2>
                    <div className="flex items-center gap-2.5">
                      <span className="hidden text-xs text-ink-muted tabular-nums sm:inline">
                        avg <strong className="font-semibold text-forest">{avg.toFixed(1)}</strong>{' '}
                        · {min === max ? min : `${min}–${max}`} mg/dl
                      </span>
                      <span className="rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-medium text-sage-ink tabular-nums">
                        {dayReadings.length} of 4 recorded
                      </span>
                    </div>
                  </div>

                  <div className="divide-y divide-line/80">
                    {dayReadings.map((reading) => (
                      <div
                        key={reading.id}
                        className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-ivory/45"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink">
                            {SLOT_META[reading.slot].label}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {SLOT_META[reading.slot].windowHint}
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <span className="font-display text-2xl font-medium text-forest tabular-nums">
                              {reading.value}
                            </span>
                            <span className="ml-1 text-xs text-ink-muted">mg/dl</span>
                          </div>

                          <div className="flex items-center gap-1">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.9 }}
                              onClick={() =>
                                setModalState({ open: true, mode: 'edit', reading })
                              }
                              aria-label={`Edit ${SLOT_META[reading.slot].label} reading on ${formatReadableDate(reading.date)}`}
                              className="rounded-lg p-2 text-ink-secondary transition-colors hover:bg-sage hover:text-forest"
                            >
                              <Pencil className="h-4 w-4" />
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setDeletingReading(reading)}
                              aria-label={`Delete ${SLOT_META[reading.slot].label} reading on ${formatReadableDate(reading.date)}`}
                              className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-coral-soft hover:text-coral"
                            >
                              <Trash2 className="h-4 w-4" />
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.section>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <ReadingModal
        open={modalState.open}
        mode={modalState.mode}
        initialDate={modalState.reading?.date || today}
        initialSlot={modalState.reading?.slot || 'morning'}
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
