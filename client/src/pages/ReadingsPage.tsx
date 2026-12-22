import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DatePillInput } from '../components/DatePillInput';
import { CountUpNumber } from '../components/motion/CountUpNumber';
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
  { key: 'morning', label: 'Morning (fasting)' },
  { key: 'after_breakfast', label: 'After breakfast' },
  { key: 'after_lunch', label: 'After lunch' },
  { key: 'after_dinner', label: 'After dinner' },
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
    date: string;
    slot: ReadingSlot;
    reading: Reading | null;
  }>({
    open: false,
    mode: 'create',
    date: today,
    slot: 'morning',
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

  const filteredSummary = useMemo(() => {
    if (readings.length === 0) return null;
    const vals = readings.map((r) => r.value);
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return {
      average: Number(avg.toFixed(1)),
      min: Math.min(...vals),
      max: Math.max(...vals),
    };
  }, [readings]);

  const hasActiveFilters = Boolean(fromDate || toDate || slotFilter);

  const clearFilters = () => {
    setFromDate('');
    setToDate('');
    setSlotFilter('');
  };

  const applyPreset = (preset: '7d' | '30d' | 'month') => {
    if (preset === '7d') {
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
          <p className="font-mono-meta text-[11px] font-medium tracking-[0.14em] text-coral uppercase">
            Journal Ledger
          </p>
          <SplitHeadline
            text="Readings"
            className="font-display mt-1 text-3xl font-medium tracking-tight text-ink sm:text-[2.3rem]"
          />
          <p className="mt-1 text-sm text-ink-secondary">
            Every saved moment organized chronologically across your four daily checkpoints.
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() =>
            setModalState({
              open: true,
              mode: 'create',
              date: today,
              slot: 'morning',
              reading: null,
            })
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-ivory shadow-[0_6px_16px_-8px_rgba(19,42,32,0.5)] transition-colors hover:bg-forest-hover"
        >
          <Plus className="h-4 w-4" />
          Add reading
        </motion.button>
      </header>

      {/* Master-Detail Split Layout: Sticky Filter Rail + Chronological Matrix Ledger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[290px_1fr] lg:items-start">
        {/* Sticky Filter & Summary Rail */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <section aria-label="Filter readings" className="sweety-card space-y-5 p-5">
            <div>
              <p className="font-mono-meta text-[10px] font-medium tracking-[0.14em] text-ink-muted uppercase">
                Filter by moment
              </p>
              <div
                role="tablist"
                aria-label="Filter by time slot"
                className="mt-2.5 space-y-1"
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
                      className={`relative flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                        active ? 'text-ivory' : 'text-ink-secondary hover:bg-ivory hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="readings-slot-rail-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-forest"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 border-t border-line pt-4">
              <div className="flex items-center justify-between">
                <p className="font-mono-meta text-[10px] font-medium tracking-[0.14em] text-ink-muted uppercase">
                  Date range
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-coral hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['7d', '7 days'],
                    ['30d', '30 days'],
                    ['month', 'This month'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => applyPreset(id)}
                    className="rounded-lg border border-line bg-ivory px-2.5 py-1 text-[11px] font-medium text-ink-secondary transition-colors hover:border-sage-strong hover:bg-sage hover:text-forest"
                  >
                    {label}
                  </button>
                ))}
              </div>

              <DatePillInput
                id="filter-from"
                label="From"
                value={fromDate}
                max={toDate || today}
                placeholder="Start date"
                onChange={setFromDate}
              />

              <DatePillInput
                id="filter-to"
                label="To"
                value={toDate}
                min={fromDate || undefined}
                max={today}
                placeholder="End date"
                onChange={setToDate}
              />
            </div>

            {/* Live Filtered Summary */}
            <div className="rounded-2xl border border-sage-strong bg-sage/60 p-4">
              <p className="font-mono-meta text-[10px] tracking-[0.12em] text-sage-ink uppercase">
                Filtered Summary
              </p>
              <p className="mt-1 text-xs font-medium text-ink tabular-nums">
                Showing {readings.length} {readings.length === 1 ? 'reading' : 'readings'} across{' '}
                {groupedByDate.length} {groupedByDate.length === 1 ? 'day' : 'days'}
              </p>
              {filteredSummary && (
                <div className="mt-3 flex items-baseline justify-between border-t border-sage-strong/70 pt-3">
                  <div>
                    <span className="font-display text-2xl font-medium text-forest">
                      <CountUpNumber value={filteredSummary.average} decimals={1} />
                    </span>
                    <span className="ml-1 font-mono-meta text-[10px] text-sage-ink">
                      mg/dl avg
                    </span>
                  </div>
                  <span className="font-mono-meta text-[11px] text-ink-secondary">
                    {filteredSummary.min}–{filteredSummary.max}
                  </span>
                </div>
              )}
            </div>
          </section>
        </aside>

        {/* Chronological Day Matrix Ledger */}
        <div className="min-w-0">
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
                    onClick={() =>
                      setModalState({
                        open: true,
                        mode: 'create',
                        date: today,
                        slot: 'morning',
                        reading: null,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-ivory hover:bg-forest-hover"
                  >
                    <Plus className="h-4 w-4" />
                    Add reading
                  </button>
                )
              }
            />
          ) : (
            <div className="space-y-3.5">
              <AnimatePresence initial={false}>
                {groupedByDate.map(([date, dayReadings]) => {
                  const bySlot = new Map<ReadingSlot, Reading>();
                  for (const r of dayReadings) bySlot.set(r.slot, r);

                  const vals = dayReadings.map((r) => r.value);
                  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
                  const visibleSlots = slotFilter
                    ? SLOT_LIST.filter((s) => s.key === slotFilter)
                    : SLOT_LIST;

                  return (
                    <motion.section
                      key={date}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                      className="sweety-card overflow-hidden p-4 sm:p-5"
                    >
                      {/* Day Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5">
                        <h2 className="text-sm font-semibold text-ink">
                          {formatDayWithWeekday(date)}
                        </h2>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono-meta text-[11px] text-ink-muted">
                            avg <strong className="font-semibold text-forest">{avg.toFixed(1)}</strong>{' '}
                            mg/dl
                          </span>
                          <span className="rounded-full bg-sage px-2.5 py-0.5 font-mono-meta text-[10px] font-medium text-sage-ink">
                            {dayReadings.length}/4
                          </span>
                        </div>
                      </div>

                      {/* 4-Slot Horizontal Matrix */}
                      <div
                        className={`grid gap-2.5 ${
                          visibleSlots.length === 1
                            ? 'grid-cols-1'
                            : 'grid-cols-2 sm:grid-cols-4'
                        }`}
                      >
                        {visibleSlots.map((slot) => {
                          const entry = bySlot.get(slot.key);
                          if (!entry) {
                            return (
                              <button
                                key={slot.key}
                                type="button"
                                onClick={() =>
                                  setModalState({
                                    open: true,
                                    mode: 'create',
                                    date,
                                    slot: slot.key,
                                    reading: null,
                                  })
                                }
                                className="group flex flex-col justify-between rounded-xl border border-dashed border-line-strong bg-ivory/45 p-3 text-left transition-colors hover:border-forest/40 hover:bg-ivory"
                              >
                                <span className="text-[11px] font-medium text-ink-muted">
                                  {slot.shortLabel}
                                </span>
                                <div className="mt-2.5 flex items-center justify-between">
                                  <span className="text-xs text-ink-muted/70 italic">—</span>
                                  <Plus className="h-3.5 w-3.5 text-ink-muted opacity-70 transition-opacity group-hover:text-forest group-hover:opacity-100" />
                                </div>
                              </button>
                            );
                          }

                          return (
                            <div
                              key={slot.key}
                              className="group flex flex-col justify-between rounded-xl border border-sage-strong/80 bg-[#EFF4EF] p-3 transition-colors hover:border-forest/35"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[11px] font-semibold text-sage-ink">
                                  {slot.shortLabel}
                                </span>
                                <div className="flex items-center gap-0.5 opacity-80 transition-opacity group-hover:opacity-100">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setModalState({
                                        open: true,
                                        mode: 'edit',
                                        date: entry.date,
                                        slot: entry.slot,
                                        reading: entry,
                                      })
                                    }
                                    aria-label={`Edit ${SLOT_META[entry.slot].label} reading on ${formatReadableDate(entry.date)}`}
                                    className="rounded-md p-1 text-ink-secondary hover:bg-paper hover:text-forest"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeletingReading(entry)}
                                    aria-label={`Delete ${SLOT_META[entry.slot].label} reading on ${formatReadableDate(entry.date)}`}
                                    className="rounded-md p-1 text-ink-muted hover:bg-coral-soft hover:text-coral"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>

                              <div className="mt-2 flex items-baseline gap-1">
                                <span className="font-display text-2xl leading-none font-medium text-forest tabular-nums">
                                  {entry.value}
                                </span>
                                <span className="font-mono-meta text-[10px] text-ink-muted">
                                  mg/dl
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.section>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      <ReadingModal
        open={modalState.open}
        mode={modalState.mode}
        initialDate={modalState.date}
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
