import { useState } from 'react';
import { CalendarDays, CalendarRange, Clock, Download, Layers } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DateNavigator } from '../components/DateNavigator';
import { MetricsBento } from '../components/MetricsBento';
import { ReportsSkeleton } from '../components/motion/EditorialSkeleton';
import { RangeTrack } from '../components/motion/RangeTrack';
import { EmptyState, ErrorBanner } from '../components/StateViews';
import { useToast } from '../components/Toast';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { useReports } from '../hooks/useReports';
import { SLOT_META } from '../lib/constants';
import { downloadReportCsv } from '../lib/csv';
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
  const { showToast } = useToast();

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
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-meta text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
            Analytical Dossier
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Reports</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Daily, month-to-date, and previous calendar month aggregates from PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DateNavigator date={selectedDate} onChange={handleDateChange} compact />
          {report && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                downloadReportCsv(report);
                showToast('Exported report CSV.');
              }}
            >
              <Download className="size-4" />
              Export CSV
            </Button>
          )}
        </div>
      </header>

      {isLoading ? (
        <ReportsSkeleton />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Could not load reports.'}
          onRetry={() => void refetch()}
        />
      ) : report ? (
        <div className="space-y-6">
          {/* Interactive MagicBento Metrics Summary */}
          <MetricsBento
            report={report}
            selectedDate={selectedDate}
            onSelectDate={handleDateChange}
          />

          {/* 1. Daily Report Detail */}
          <Card aria-labelledby="daily-report-heading">
            <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 border-b pb-5">
              <div className="flex items-start gap-3">
                <div className="bg-primary text-primary-foreground mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg">
                  <Clock className="size-4" />
                </div>
                <div>
                  <CardTitle id="daily-report-heading" className="text-xl">
                    Daily report
                  </CardTitle>
                  <CardDescription className="mt-0.5">
                    {formatReadableDate(report.daily.date)}
                  </CardDescription>
                </div>
              </div>
              <Badge variant="secondary" className="font-mono-meta">
                {report.daily.count} {report.daily.count === 1 ? 'reading' : 'readings'}
              </Badge>
            </CardHeader>

            <CardContent className="pt-2">
              {report.daily.count === 0 ? (
                <EmptyState
                  title="No readings on this date"
                  description={`There are no saved glucose entries for ${formatReadableDate(report.daily.date)}. Averages are only shown when readings exist.`}
                />
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="bg-muted/40 rounded-lg border p-4">
                      <p className="font-mono-meta text-muted-foreground text-[10px] uppercase">
                        Highest
                      </p>
                      <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                        {report.daily.highest}{' '}
                        <span className="text-muted-foreground text-xs font-normal">mg/dl</span>
                      </p>
                    </div>
                    <div className="bg-muted/40 rounded-lg border p-4">
                      <p className="font-mono-meta text-muted-foreground text-[10px] uppercase">
                        Lowest
                      </p>
                      <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                        {report.daily.lowest}{' '}
                        <span className="text-muted-foreground text-xs font-normal">mg/dl</span>
                      </p>
                    </div>
                    <div className="bg-primary text-primary-foreground rounded-lg border p-4">
                      <p className="font-mono-meta text-primary-foreground/75 text-[10px] uppercase">
                        Average
                      </p>
                      <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                        {report.daily.average?.toFixed(1)}{' '}
                        <span className="text-primary-foreground/75 text-xs font-normal">
                          mg/dl
                        </span>
                      </p>
                    </div>
                    <div className="bg-muted/40 rounded-lg border p-4">
                      <p className="font-mono-meta text-muted-foreground text-[10px] uppercase">
                        Count
                      </p>
                      <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                        {report.daily.count}{' '}
                        <span className="text-muted-foreground text-xs font-normal">entries</span>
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

                  <div className="mt-6 overflow-hidden rounded-lg border">
                    <Table>
                      <TableHeader className="bg-muted/50">
                        <TableRow>
                          <TableHead>Time slot</TableHead>
                          <TableHead className="hidden sm:table-cell">Calendar date</TableHead>
                          <TableHead className="text-right">Reading</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {report.daily.readings.map((r) => (
                          <TableRow key={r.id}>
                            <TableCell className="font-medium">
                              {SLOT_META[r.slot].label}
                            </TableCell>
                            <TableCell className="text-muted-foreground hidden font-mono-meta text-xs sm:table-cell">
                              {formatReadableDate(r.date)}
                            </TableCell>
                            <TableCell className="text-right font-mono-meta font-semibold tabular-nums">
                              {r.value}{' '}
                              <span className="text-muted-foreground text-xs font-normal">
                                mg/dl
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* 2 & 3. Month-to-date & Previous Month Side-by-Side Dossiers */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Month-to-date */}
            <Card aria-labelledby="mtd-report-heading" className="justify-between">
              <div>
                <CardHeader className="flex flex-row items-start justify-between gap-3 border-b pb-5">
                  <div className="flex items-start gap-3">
                    <div className="bg-secondary text-secondary-foreground mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg">
                      <CalendarRange className="size-4" />
                    </div>
                    <div>
                      <CardTitle id="mtd-report-heading" className="text-xl">
                        Month-to-date report
                      </CardTitle>
                      <CardDescription className="mt-0.5">
                        {formatDateRange(report.monthToDate.startDate, report.monthToDate.endDate)}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="font-mono-meta">
                    {report.monthToDate.count}
                  </Badge>
                </CardHeader>

                <CardContent className="pt-5">
                  {report.monthToDate.count === 0 ? (
                    <EmptyState
                      title="No month-to-date readings"
                      description={`No readings were logged between ${formatDateRange(report.monthToDate.startDate, report.monthToDate.endDate)}.`}
                    />
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-muted/40 rounded-lg border p-4">
                          <p className="font-mono-meta text-muted-foreground text-[10px] uppercase">
                            Average
                          </p>
                          <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                            {report.monthToDate.average?.toFixed(1)}{' '}
                            <span className="text-muted-foreground text-xs font-normal">mg/dl</span>
                          </p>
                        </div>
                        <div className="bg-muted/40 rounded-lg border p-4">
                          <p className="font-mono-meta text-muted-foreground text-[10px] uppercase">
                            Readings
                          </p>
                          <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                            {report.monthToDate.count}{' '}
                            <span className="text-muted-foreground text-xs font-normal">
                              entries
                            </span>
                          </p>
                        </div>
                        <div className="bg-muted/40 rounded-lg border p-4">
                          <p className="font-mono-meta text-muted-foreground text-[10px] uppercase">
                            Highest
                          </p>
                          <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                            {report.monthToDate.highest}{' '}
                            <span className="text-muted-foreground text-xs font-normal">mg/dl</span>
                          </p>
                        </div>
                        <div className="bg-muted/40 rounded-lg border p-4">
                          <p className="font-mono-meta text-muted-foreground text-[10px] uppercase">
                            Lowest
                          </p>
                          <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                            {report.monthToDate.lowest}{' '}
                            <span className="text-muted-foreground text-xs font-normal">mg/dl</span>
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
                </CardContent>
              </div>

              {monthDelta !== null && (
                <CardContent className="pt-0">
                  <Badge variant="secondary" className="font-mono-meta text-[11px]">
                    MTD average is {monthDelta > 0 ? `+${monthDelta}` : monthDelta} mg/dl vs{' '}
                    {report.monthly.label}
                  </Badge>
                </CardContent>
              )}
            </Card>

            {/* Previous Month */}
            <Card aria-labelledby="monthly-report-heading" className="justify-between">
              <div>
                <CardHeader className="flex flex-row items-start justify-between gap-3 border-b pb-5">
                  <div className="flex items-start gap-3">
                    <div className="bg-secondary text-secondary-foreground mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg">
                      <CalendarDays className="size-4" />
                    </div>
                    <div>
                      <CardTitle id="monthly-report-heading" className="text-xl">
                        Monthly report
                      </CardTitle>
                      <CardDescription className="mt-0.5">
                        Previous full calendar month ·{' '}
                        {formatDateRange(report.monthly.startDate, report.monthly.endDate)}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="font-mono-meta">
                    {report.monthly.count}
                  </Badge>
                </CardHeader>

                <CardContent className="pt-5">
                  {report.monthly.count === 0 ? (
                    <EmptyState
                      title={`No readings in ${report.monthly.label}`}
                      description={`No readings were recorded during ${formatDateRange(report.monthly.startDate, report.monthly.endDate)}.`}
                    />
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-muted/40 rounded-lg border p-4">
                          <p className="font-mono-meta text-muted-foreground text-[10px] uppercase">
                            Average
                          </p>
                          <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                            {report.monthly.average?.toFixed(1)}{' '}
                            <span className="text-muted-foreground text-xs font-normal">mg/dl</span>
                          </p>
                        </div>
                        <div className="bg-muted/40 rounded-lg border p-4">
                          <p className="font-mono-meta text-muted-foreground text-[10px] uppercase">
                            Readings
                          </p>
                          <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                            {report.monthly.count}{' '}
                            <span className="text-muted-foreground text-xs font-normal">
                              entries
                            </span>
                          </p>
                        </div>
                        <div className="bg-muted/40 rounded-lg border p-4">
                          <p className="font-mono-meta text-muted-foreground text-[10px] uppercase">
                            Highest
                          </p>
                          <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                            {report.monthly.highest}{' '}
                            <span className="text-muted-foreground text-xs font-normal">mg/dl</span>
                          </p>
                        </div>
                        <div className="bg-muted/40 rounded-lg border p-4">
                          <p className="font-mono-meta text-muted-foreground text-[10px] uppercase">
                            Lowest
                          </p>
                          <p className="mt-1 font-mono-meta text-2xl font-semibold tabular-nums">
                            {report.monthly.lowest}{' '}
                            <span className="text-muted-foreground text-xs font-normal">mg/dl</span>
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
                </CardContent>
              </div>

              <CardContent className="pt-0">
                <p className="text-muted-foreground font-mono-meta text-[11px]">
                  Full calendar boundaries · {report.timezone}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* 4. Moment Pattern Breakdown (Month-to-Date by Checkpoint) */}
          {report.slotBreakdown && report.slotBreakdown.some((s) => s.count > 0) && (
            <Card aria-labelledby="slot-breakdown-heading">
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 border-b pb-5">
                <div className="flex items-start gap-3">
                  <div className="bg-secondary text-secondary-foreground mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg">
                    <Layers className="size-4" />
                  </div>
                  <div>
                    <CardTitle id="slot-breakdown-heading" className="text-xl">
                      Moment pattern breakdown
                    </CardTitle>
                    <CardDescription className="mt-0.5">
                      Month-to-date averages by daily checkpoint ·{' '}
                      {formatDateRange(report.monthToDate.startDate, report.monthToDate.endDate)}
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="outline" className="font-mono-meta">
                  4 checkpoints
                </Badge>
              </CardHeader>

              <CardContent className="pt-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {report.slotBreakdown.map((item) => {
                    const meta = SLOT_META[item.slot];
                    const maxAvg = Math.max(
                      1,
                      ...report.slotBreakdown!.map((b) => b.average ?? 0),
                    );
                    const widthPct =
                      item.average !== null ? Math.max(12, (item.average / maxAvg) * 100) : 0;

                    return (
                      <div key={item.slot} className="bg-muted/35 flex flex-col justify-between rounded-lg border p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{meta.label}</span>
                          <Badge variant="secondary" className="font-mono-meta text-[10px]">
                            {item.count}
                          </Badge>
                        </div>

                        <div className="mt-3 flex items-baseline gap-1.5">
                          <span className="font-mono-meta text-2xl font-semibold tabular-nums">
                            {item.average !== null ? item.average.toFixed(1) : '—'}
                          </span>
                          <span className="text-muted-foreground font-mono-meta text-xs">
                            mg/dl avg
                          </span>
                        </div>

                        <div className="bg-muted mt-3 h-1.5 w-full overflow-hidden rounded-full">
                          {item.average !== null && (
                            <div
                              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                              style={{ width: `${widthPct}%` }}
                            />
                          )}
                        </div>

                        <p className="text-muted-foreground mt-2 font-mono-meta text-[11px]">
                          {item.lowest !== null && item.highest !== null
                            ? `Range ${item.lowest}–${item.highest} mg/dl`
                            : 'No entries logged'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      ) : null}
    </div>
  );
}
