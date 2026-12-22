import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DatePillInput } from '../components/DatePillInput';
import { ReadingsSkeleton } from '../components/motion/EditorialSkeleton';
import { ReadingModal } from '../components/ReadingModal';
import { EmptyState, ErrorBanner } from '../components/StateViews';
import { useToast } from '../components/Toast';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { useDeleteReading, usePaginatedReadings, useReadings } from '../hooks/useReadings';
import { SLOT_LIST, SLOT_META } from '../lib/constants';
import { downloadReadingsCsv } from '../lib/csv';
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
  const [viewTab, setViewTab] = useState<'cards' | 'table'>('cards');
  const [page, setPage] = useState(1);
  const pageSize = 20;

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

  const { data: pagedData, isLoading: isPagedLoading } = usePaginatedReadings(
    {
      from: fromDate || undefined,
      to: toDate || undefined,
      slot: slotFilter || undefined,
      page,
      limit: pageSize,
    },
    { enabled: viewTab === 'table' },
  );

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
    setPage(1);
  };

  const applyPreset = (preset: '7d' | '30d' | 'month') => {
    setPage(1);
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
          <p className="font-mono-meta text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
            Journal Ledger
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Readings</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Every saved moment organized chronologically across your four daily checkpoints.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {readings.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                downloadReadingsCsv(readings, `sweety-readings-${today}.csv`);
                showToast('Exported readings CSV.');
              }}
            >
              <Download className="size-4" />
              Export CSV
            </Button>
          )}
          <Button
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
          >
            <Plus className="size-4" />
            Add reading
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
        {/* Sticky Filter & Summary Rail */}
        <aside className="lg:sticky lg:top-20">
          <Card aria-label="Filter readings">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Filters</CardTitle>
                {hasActiveFilters && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="h-7 px-2 text-xs"
                  >
                    <RotateCcw className="size-3" />
                    Reset
                  </Button>
                )}
              </div>
              <CardDescription className="text-xs">
                Narrow down by checkpoint or date range.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <p className="font-mono-meta text-muted-foreground mb-2 text-[10px] font-medium tracking-wider uppercase">
                  Moment
                </p>
                <div role="tablist" aria-label="Filter by time slot" className="space-y-1">
                  {SLOT_FILTER_TABS.map((tab) => {
                    const active = slotFilter === tab.key;
                    return (
                      <button
                        key={tab.label}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setSlotFilter(tab.key);
                          setPage(1);
                        }}
                        className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-left text-xs font-medium transition-colors ${
                          active
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                        }`}
                      >
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <p className="font-mono-meta text-muted-foreground text-[10px] font-medium tracking-wider uppercase">
                  Date range
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['7d', '7 days'],
                      ['30d', '30 days'],
                      ['month', 'This month'],
                    ] as const
                  ).map(([id, label]) => (
                    <Button
                      key={id}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => applyPreset(id)}
                      className="h-7 px-2.5 text-xs"
                    >
                      {label}
                    </Button>
                  ))}
                </div>

                <DatePillInput
                  id="filter-from"
                  label="From"
                  value={fromDate}
                  max={toDate || today}
                  placeholder="Start date"
                  onChange={(val) => {
                    setFromDate(val);
                    setPage(1);
                  }}
                />

                <DatePillInput
                  id="filter-to"
                  label="To"
                  value={toDate}
                  min={fromDate || undefined}
                  max={today}
                  placeholder="End date"
                  onChange={(val) => {
                    setToDate(val);
                    setPage(1);
                  }}
                />
              </div>

              <div className="bg-muted/50 rounded-lg border p-3.5">
                <p className="font-mono-meta text-muted-foreground text-[10px] tracking-wider uppercase">
                  Filtered Summary
                </p>
                <p className="mt-1 text-xs font-medium tabular-nums">
                  {readings.length} {readings.length === 1 ? 'reading' : 'readings'} across{' '}
                  {groupedByDate.length} {groupedByDate.length === 1 ? 'day' : 'days'}
                </p>
                {filteredSummary && (
                  <div className="mt-3 flex items-baseline justify-between border-t pt-2.5">
                    <div>
                      <span className="font-mono-meta text-xl font-semibold">
                        {filteredSummary.average.toFixed(1)}
                      </span>
                      <span className="text-muted-foreground ml-1 font-mono-meta text-[10px]">
                        mg/dl avg
                      </span>
                    </div>
                    <Badge variant="outline" className="font-mono-meta text-[10px]">
                      {filteredSummary.min}–{filteredSummary.max}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </aside>

        {/* Chronological Ledger */}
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
                  <Button type="button" variant="outline" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button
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
                  >
                    <Plus className="size-4" />
                    Add reading
                  </Button>
                )
              }
            />
          ) : (
            <Tabs
              value={viewTab}
              onValueChange={(v) => setViewTab(v as 'cards' | 'table')}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <TabsList>
                  <TabsTrigger value="cards">Day cards</TabsTrigger>
                  <TabsTrigger value="table">Table view</TabsTrigger>
                </TabsList>
                <span className="text-muted-foreground font-mono-meta text-xs">
                  {groupedByDate.length} {groupedByDate.length === 1 ? 'day' : 'days'}
                </span>
              </div>

              <TabsContent value="cards" className="space-y-3.5">
                {groupedByDate.map(([date, dayReadings]) => {
                  const bySlot = new Map<ReadingSlot, Reading>();
                  for (const r of dayReadings) bySlot.set(r.slot, r);

                  const vals = dayReadings.map((r) => r.value);
                  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
                  const visibleSlots = slotFilter
                    ? SLOT_LIST.filter((s) => s.key === slotFilter)
                    : SLOT_LIST;

                  return (
                    <Card key={date} className="gap-4 py-4">
                      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 px-5 pb-0">
                        <CardTitle className="text-sm">{formatDayWithWeekday(date)}</CardTitle>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground font-mono-meta text-xs">
                            avg <strong className="text-foreground">{avg.toFixed(1)}</strong> mg/dl
                          </span>
                          <Badge variant={dayReadings.length === 4 ? 'emerald' : 'secondary'}>
                            {dayReadings.length}/4
                          </Badge>
                        </div>
                      </CardHeader>

                      <CardContent className="px-5">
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
                                  className="hover:border-ring/50 hover:bg-muted/50 bg-muted/20 group flex flex-col justify-between rounded-lg border border-dashed p-3 text-left transition-colors"
                                >
                                  <span className="text-muted-foreground text-[11px] font-medium">
                                    {slot.shortLabel}
                                  </span>
                                  <div className="mt-2.5 flex items-center justify-between">
                                    <span className="text-muted-foreground/70 text-xs italic">—</span>
                                    <Plus className="text-muted-foreground group-hover:text-foreground size-3.5" />
                                  </div>
                                </button>
                              );
                            }

                            return (
                              <div
                                key={slot.key}
                                className="bg-card hover:border-ring/50 group flex flex-col justify-between rounded-lg border p-3 transition-colors"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-muted-foreground text-[11px] font-medium">
                                    {slot.shortLabel}
                                  </span>
                                  <div className="flex items-center gap-0.5">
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
                                      className="text-muted-foreground hover:bg-accent hover:text-foreground rounded-md p-1"
                                    >
                                      <Pencil className="size-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeletingReading(entry)}
                                      aria-label={`Delete ${SLOT_META[entry.slot].label} reading on ${formatReadableDate(entry.date)}`}
                                      className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-md p-1"
                                    >
                                      <Trash2 className="size-3" />
                                    </button>
                                  </div>
                                </div>

                                <div className="mt-2 flex items-baseline gap-1">
                                  <span className="font-mono-meta text-2xl leading-none font-semibold tabular-nums">
                                    {entry.value}
                                  </span>
                                  <span className="text-muted-foreground font-mono-meta text-[10px]">
                                    mg/dl
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </TabsContent>

              <TabsContent value="table" className="space-y-3">
                <Card className="overflow-hidden py-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Checkpoint</TableHead>
                        <TableHead className="text-right">Glucose</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isPagedLoading ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-muted-foreground py-8 text-center text-sm">
                            Loading page {page}…
                          </TableCell>
                        </TableRow>
                      ) : (
                        (pagedData?.readings ?? readings.slice((page - 1) * pageSize, page * pageSize)).map((entry) => (
                          <TableRow key={entry.id}>
                            <TableCell className="font-mono-meta text-xs">
                              {formatReadableDate(entry.date)}
                            </TableCell>
                            <TableCell className="font-medium">
                              {SLOT_META[entry.slot].label}
                            </TableCell>
                            <TableCell className="text-right font-mono-meta font-semibold tabular-nums">
                              {entry.value}{' '}
                              <span className="text-muted-foreground text-xs font-normal">mg/dl</span>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="inline-flex items-center gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-sm"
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
                                >
                                  <Pencil className="size-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-sm"
                                  onClick={() => setDeletingReading(entry)}
                                  aria-label={`Delete ${SLOT_META[entry.slot].label} reading on ${formatReadableDate(entry.date)}`}
                                  className="text-muted-foreground hover:text-destructive"
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </Card>

                {pagedData?.pagination && pagedData.pagination.totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                    <p className="text-muted-foreground font-mono-meta text-xs">
                      Page {pagedData.pagination.page} of {pagedData.pagination.totalPages} ·{' '}
                      {pagedData.pagination.total} readings
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft className="size-3.5" />
                        Previous
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={page >= pagedData.pagination.totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        Next
                        <ChevronRight className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>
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
