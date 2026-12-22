import { useMemo, useState } from 'react';
import { Filter, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ReadingModal } from '../components/ReadingModal';
import { EmptyState, ErrorBanner, LoadingPanel } from '../components/StateViews';
import { useToast } from '../components/Toast';
import { useDeleteReading, useReadings } from '../hooks/useReadings';
import { SLOT_LIST, SLOT_META } from '../lib/constants';
import { formatDayWithWeekday, formatReadableDate, getTodayYMD } from '../lib/dates';
import type { Reading, ReadingSlot } from '../types';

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
    <div className="space-y-6 animate-fade-in">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-coral uppercase">
            Journal Log
          </p>
          <h1 className="font-display mt-1 text-3xl font-medium tracking-tight text-ink">
            Readings
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Browse, filter, add, edit, or remove any blood glucose entry.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalState({ open: true, mode: 'create', reading: null })}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-forest-hover"
        >
          <Plus className="h-4 w-4" />
          Add reading
        </button>
      </header>

      {/* Filters */}
      <section aria-label="Filter readings" className="sweety-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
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

        <div className="mt-3 flex items-center gap-1.5 text-xs text-ink-muted">
          <Filter className="h-3.5 w-3.5" />
          <span className="tabular-nums">
            Showing {readings.length} {readings.length === 1 ? 'reading' : 'readings'}
            {groupedByDate.length > 0 && ` across ${groupedByDate.length} ${groupedByDate.length === 1 ? 'day' : 'days'}`}
          </span>
        </div>
      </section>

      {/* Content */}
      {isLoading ? (
        <LoadingPanel label="Loading your readings…" />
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
          {groupedByDate.map(([date, dayReadings]) => (
            <section key={date} className="sweety-card overflow-hidden">
              <div className="flex items-center justify-between border-b border-line bg-ivory/75 px-5 py-3">
                <h2 className="text-sm font-semibold text-ink">{formatDayWithWeekday(date)}</h2>
                <span className="rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-medium text-sage-ink tabular-nums">
                  {dayReadings.length} of 4 recorded
                </span>
              </div>

              <div className="divide-y divide-line/80">
                {dayReadings.map((reading) => (
                  <div
                    key={reading.id}
                    className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-ivory/40"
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
                        <span className="font-display tabular-nums text-2xl font-medium text-forest">
                          {reading.value}
                        </span>
                        <span className="ml-1 text-xs text-ink-muted">mg/dl</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setModalState({ open: true, mode: 'edit', reading })
                          }
                          aria-label={`Edit ${SLOT_META[reading.slot].label} reading on ${formatReadableDate(reading.date)}`}
                          className="rounded-lg p-2 text-ink-secondary transition-colors hover:bg-sage hover:text-forest"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingReading(reading)}
                          aria-label={`Delete ${SLOT_META[reading.slot].label} reading on ${formatReadableDate(reading.date)}`}
                          className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-coral-soft hover:text-coral"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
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
