import { useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DateNavigator } from '../components/DateNavigator';
import { FourMoments } from '../components/FourMoments';
import { MetricsBento } from '../components/MetricsBento';
import { DashboardSkeleton } from '../components/motion/EditorialSkeleton';
import { ReadingModal } from '../components/ReadingModal';
import { EmptyState, ErrorBanner } from '../components/StateViews';
import { useToast } from '../components/Toast';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { WeekStrip } from '../components/WeekStrip';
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
  const navigate = useNavigate();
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
    <div className="space-y-6">
      {/* Page Header + Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-mono-meta text-[11px]">
              {formatDayWithWeekday(selectedDate)}
            </Badge>
            <span className="text-muted-foreground text-xs">
              A little more clarity, every day.
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {greeting}, {firstName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <DateNavigator date={selectedDate} onChange={setSelectedDate} />
          <Button type="button" onClick={() => openAddModal('morning')}>
            <Plus className="size-4" />
            Log reading
          </Button>
        </div>
      </div>

      {/* 7-Day Interactive Calendar Ribbon */}
      <WeekStrip selectedDate={selectedDate} onSelectDate={setSelectedDate} />

      {isLoading ? (
        <DashboardSkeleton />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Could not load your dashboard.'}
          onRetry={() => void refetch()}
        />
      ) : report && daily ? (
        <>
          {/* Metrics Bento powered by MagicBento */}
          <section aria-labelledby="metrics-bento-heading" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 id="metrics-bento-heading" className="text-sm font-semibold tracking-tight">
                  Metrics Overview
                </h2>
                <p className="text-muted-foreground text-xs">
                  Live daily, 14-day trajectory, and period aggregates
                </p>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to={`/reports?date=${encodeURIComponent(selectedDate)}`}>
                  Detailed reports
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </Button>
            </div>

            <MetricsBento
              report={report}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onOpenReports={() =>
                navigate(`/reports?date=${encodeURIComponent(selectedDate)}`)
              }
            />
          </section>

          {/* Four Moments Daily Checkpoints */}
          <FourMoments
            readings={daily.readings}
            selectedDate={selectedDate}
            dailyAverage={daily.average}
            onAdd={openAddModal}
            onEdit={openEditModal}
            onDelete={setDeletingReading}
          />

          {daily.count === 0 && (
            <EmptyState
              title={`No readings logged for ${formatReadableDate(selectedDate)}`}
              description="Start with your Morning (fasting) moment or pick any slot above. Your metrics update immediately once you record an entry."
              action={
                <Button type="button" onClick={() => openAddModal('morning')}>
                  <Plus className="size-4" />
                  Add first reading
                </Button>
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
