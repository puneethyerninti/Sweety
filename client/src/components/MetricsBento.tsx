import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Activity01Icon,
  AnalyticsUpIcon,
  Calendar03Icon,
  Clock01Icon,
  DashboardSpeed01Icon,
  DropletIcon,
} from '@hugeicons/core-free-icons';
import { ArrowUpRight } from 'lucide-react';
import MagicBento, { buildBentoCurve, sampleCurveAt, type MagicBentoItem } from './MagicBento';
import { useTheme } from './ThemeProvider';
import { Badge } from './ui/badge';
import { formatDateRange, formatReadableDate, formatShortDate } from '../lib/dates';
import type { DailyTrendPoint, ReportsResponse } from '../types';

interface MetricsBentoProps {
  report: ReportsResponse;
  selectedDate: string;
  onSelectDate?: (date: string) => void;
  onOpenReports?: () => void;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function TrendScrubVisual({
  points,
  selectedDate,
  onSelectDate,
}: {
  points: DailyTrendPoint[];
  selectedDate: string;
  onSelectDate?: (date: string) => void;
}) {
  const chartRef = useRef<HTMLDivElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const scrubRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const noteRef = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const plot = plotRef.current;
    if (!plot || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const next = { width: plot.clientWidth, height: plot.clientHeight };
      setSize((prev) => (prev && prev.width === next.width && prev.height === next.height ? prev : next));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(plot);
    return () => observer.disconnect();
  }, []);

  const values = useMemo(() => points.map((p) => p.average), [points]);
  const latest = points[points.length - 1];
  const activePoint = points.find((p) => p.date === selectedDate) ?? latest;

  const shape = useMemo(() => {
    if (!size || size.width <= 4 || size.height <= 4 || values.length === 0) return null;
    return buildBentoCurve(values, size.width, size.height);
  }, [size, values]);

  if (points.length === 0) {
    return (
      <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border/70 px-4 text-center text-xs text-muted-foreground">
        Log readings across days to see your 14-day glucose curve.
      </div>
    );
  }

  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    const plot = plotRef.current;
    const chart = chartRef.current;
    const line = scrubRef.current;
    const dot = dotRef.current;
    const label = valueRef.current;
    const note = noteRef.current;
    if (!shape || !plot || !chart || !line || !dot || !label || !note || points.length === 0) return;

    const rect = plot.getBoundingClientRect();
    const x = clamp(event.clientX - rect.left, 0, rect.width);
    const y = sampleCurveAt(shape.samples, x);
    const position = points.length === 1 ? 0 : (x / Math.max(1, rect.width)) * (points.length - 1);
    const idx = Math.round(position);
    const pt = points[clamp(idx, 0, points.length - 1)];

    chart.dataset.scrub = '';
    line.style.transform = `translateX(${x.toFixed(1)}px)`;
    dot.style.transform = `translateY(${y.toFixed(1)}px)`;
    label.textContent = `${pt.average.toFixed(1)} mg/dl`;
    note.textContent = `${formatShortDate(pt.date)} · ${pt.count} ${pt.count === 1 ? 'entry' : 'entries'}`;
  };

  const rest = () => {
    if (chartRef.current) delete chartRef.current.dataset.scrub;
    if (valueRef.current && activePoint) {
      valueRef.current.textContent = `${activePoint.average.toFixed(1)} mg/dl`;
    }
    if (noteRef.current && activePoint) {
      noteRef.current.textContent = `${formatShortDate(activePoint.date)} · ${activePoint.count} ${activePoint.count === 1 ? 'entry' : 'entries'}`;
    }
  };

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!onSelectDate || !plotRef.current || points.length === 0) return;
    const rect = plotRef.current.getBoundingClientRect();
    const x = clamp(event.clientX - rect.left, 0, rect.width);
    const position = points.length === 1 ? 0 : (x / Math.max(1, rect.width)) * (points.length - 1);
    const pt = points[clamp(Math.round(position), 0, points.length - 1)];
    if (pt) onSelectDate(pt.date);
  };

  return (
    <div
      ref={chartRef}
      className="magic-bento__chart"
      onPointerMove={scrub}
      onPointerDown={scrub}
      onPointerLeave={rest}
      onClick={handleClick}
    >
      <div className="magic-bento__figure items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span ref={valueRef} className="magic-bento__figure-value text-xl">
            {activePoint ? `${activePoint.average.toFixed(1)} mg/dl` : '—'}
          </span>
          <span ref={noteRef} className="magic-bento__figure-note">
            {activePoint
              ? `${formatShortDate(activePoint.date)} · ${activePoint.count} ${activePoint.count === 1 ? 'entry' : 'entries'}`
              : ''}
          </span>
        </div>
        <span className="font-mono-meta text-[10px] text-muted-foreground">
          {points.length}d logged
        </span>
      </div>
      <div ref={plotRef} className="magic-bento__plot mt-3 cursor-crosshair">
        {shape && size && (
          <svg viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
            <path className="magic-bento__chart-area" d={shape.area} />
            <path className="magic-bento__chart-line" d={shape.line} pathLength={1} />
            {shape.points.map(([cx, cy], idx) => {
              const pt = points[idx];
              const isSelected = pt?.date === selectedDate;
              return (
                <circle
                  key={pt?.date ?? idx}
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 4 : 2.2}
                  fill={isSelected ? 'rgb(var(--mb-accent-rgb))' : 'var(--background)'}
                  stroke="rgb(var(--mb-accent-rgb))"
                  strokeWidth={isSelected ? 2 : 1.5}
                />
              );
            })}
          </svg>
        )}
        <span ref={scrubRef} className="magic-bento__scrub">
          <span ref={dotRef} className="magic-bento__scrub-dot" />
        </span>
      </div>
    </div>
  );
}

function RecentBarsVisual({
  points,
  selectedDate,
  onSelectDate,
}: {
  points: DailyTrendPoint[];
  selectedDate: string;
  onSelectDate?: (date: string) => void;
}) {
  const recent = points.slice(-7);
  const [hovered, setHovered] = useState<DailyTrendPoint | null>(null);

  if (recent.length === 0) {
    return (
      <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border/70 px-3 text-center text-xs text-muted-foreground">
        Recent daily averages will appear as bars here.
      </div>
    );
  }

  const maxVal = Math.max(...recent.map((p) => p.average));
  const minVal = Math.min(...recent.map((p) => p.average));
  const avgVal = recent.reduce((sum, p) => sum + p.average, 0) / recent.length;
  const focus = hovered ?? recent.find((p) => p.date === selectedDate) ?? recent[recent.length - 1];

  return (
    <div className="magic-bento__bars" onMouseLeave={() => setHovered(null)}>
      <div className="magic-bento__figure justify-between">
        <div className="flex items-baseline gap-2">
          <span className="magic-bento__figure-value">{focus.average.toFixed(1)} mg/dl</span>
          <span className="magic-bento__figure-note">{formatShortDate(focus.date)}</span>
        </div>
        <span className="font-mono-meta text-[10px] text-muted-foreground">
          {recent.length}d avg {avgVal.toFixed(1)}
        </span>
      </div>
      <div className="magic-bento__bars-plot">
        {recent.map((point, index) => {
          const norm = maxVal === minVal ? 0.65 : 0.25 + ((point.average - minVal) / (maxVal - minVal)) * 0.75;
          const isPeak = point.date === selectedDate || point.average === maxVal;
          return (
            <button
              key={point.date}
              type="button"
              onMouseEnter={() => setHovered(point)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectDate?.(point.date);
              }}
              aria-label={`${formatReadableDate(point.date)}: ${point.average.toFixed(1)} mg/dl`}
              className="magic-bento__bar cursor-pointer border-0 p-0"
              data-peak={isPeak ? '' : undefined}
              style={{ '--h': norm, '--i': index } as CSSProperties}
              title={`${formatShortDate(point.date)}: ${point.average.toFixed(1)} mg/dl`}
            />
          );
        })}
      </div>
    </div>
  );
}

export function MetricsBento({
  report,
  selectedDate,
  onSelectDate,
  onOpenReports,
}: MetricsBentoProps) {
  const { theme } = useTheme();
  const { daily, monthToDate, monthly, trend } = report;

  const mtdDelta =
    monthToDate.average !== null && monthly.average !== null
      ? Number((monthToDate.average - monthly.average).toFixed(1))
      : null;

  const dailySpanPct =
    daily.lowest !== null && daily.highest !== null && daily.average !== null
      ? daily.highest === daily.lowest
        ? 50
        : clamp(((daily.average - daily.lowest) / (daily.highest - daily.lowest)) * 100, 6, 94)
      : 0;

  const items: MagicBentoItem[] = [
    {
      id: 'daily-average',
      label: 'Daily Average',
      icon: <HugeiconsIcon icon={DropletIcon} size={15} strokeWidth={1.8} />,
      visual: (
        <div className="flex flex-col justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono-meta text-3xl font-semibold tracking-tight tabular-nums">
              {daily.average !== null ? daily.average.toFixed(1) : '—'}
            </span>
            <span className="font-mono-meta text-xs text-muted-foreground">mg/dl</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={daily.count === 4 ? 'emerald' : 'secondary'} className="font-mono-meta text-[10px]">
              {daily.count}/4 moments
            </Badge>
          </div>
        </div>
      ),
      title: formatReadableDate(daily.date),
      description:
        daily.count > 0
          ? `${daily.count} ${daily.count === 1 ? 'reading' : 'readings'} recorded on this day`
          : 'No readings recorded for this date yet',
      colSpan: 1,
      rowSpan: 1,
    },
    {
      id: 'daily-span',
      label: 'Daily Span',
      icon: <HugeiconsIcon icon={Activity01Icon} size={15} strokeWidth={1.8} />,
      visual: (
        <div className="flex flex-col justify-center gap-2.5">
          <div className="flex items-baseline justify-between font-mono-meta tabular-nums">
            <div>
              <span className="text-[10px] uppercase text-muted-foreground">Low </span>
              <span className="text-lg font-semibold">
                {daily.lowest !== null ? daily.lowest : '—'}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase text-muted-foreground">High </span>
              <span className="text-lg font-semibold">
                {daily.highest !== null ? daily.highest : '—'}
              </span>
            </div>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
            {daily.average !== null && (
              <>
                <div
                  className="h-full rounded-full bg-emerald-500/40"
                  style={{ width: '100%' }}
                />
                <span
                  className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-emerald-500 shadow"
                  style={{ left: `${dailySpanPct}%` }}
                />
              </>
            )}
          </div>
        </div>
      ),
      title:
        daily.lowest !== null && daily.highest !== null
          ? `${daily.highest - daily.lowest} mg/dl spread`
          : 'No span yet',
      description: 'Lowest to highest glucose reading logged on the selected date.',
      colSpan: 1,
      rowSpan: 1,
    },
    {
      id: 'trajectory-14d',
      label: '14-Day Trajectory',
      icon: <HugeiconsIcon icon={AnalyticsUpIcon} size={15} strokeWidth={1.8} />,
      visual: (
        <TrendScrubVisual
          points={trend}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
        />
      ),
      title: 'Glucose Trend Curve',
      description: 'Scrub along the curve to inspect daily averages, or click any point to jump to that date.',
      colSpan: 2,
      rowSpan: 2,
    },
    {
      id: 'recent-bars',
      label: 'Recent Days',
      icon: <HugeiconsIcon icon={DashboardSpeed01Icon} size={15} strokeWidth={1.8} />,
      visual: (
        <RecentBarsVisual
          points={trend}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
        />
      ),
      title: '7-Day Average Distribution',
      description: 'Click any bar to inspect that day’s four moments and detailed readings.',
      colSpan: 2,
      rowSpan: 1,
    },
    {
      id: 'month-to-date',
      label: 'Month-to-Date',
      icon: <HugeiconsIcon icon={Clock01Icon} size={15} strokeWidth={1.8} />,
      visual: (
        <div className="flex flex-col justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono-meta text-2xl font-semibold tracking-tight tabular-nums">
              {monthToDate.average !== null ? monthToDate.average.toFixed(1) : '—'}
            </span>
            <span className="font-mono-meta text-xs text-muted-foreground">mg/dl</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className="font-mono-meta text-[10px]">
              {monthToDate.count} {monthToDate.count === 1 ? 'entry' : 'entries'}
            </Badge>
            {mtdDelta !== null && (
              <Badge variant="secondary" className="font-mono-meta text-[10px]">
                {mtdDelta > 0 ? `+${mtdDelta}` : mtdDelta} vs prev
              </Badge>
            )}
          </div>
        </div>
      ),
      title: formatDateRange(monthToDate.startDate, monthToDate.endDate),
      description:
        monthToDate.lowest !== null && monthToDate.highest !== null
          ? `Range ${monthToDate.lowest}–${monthToDate.highest} mg/dl`
          : 'No entries logged month-to-date',
      colSpan: 1,
      rowSpan: 1,
    },
    {
      id: 'previous-month',
      label: monthly.label,
      icon: <HugeiconsIcon icon={Calendar03Icon} size={15} strokeWidth={1.8} />,
      visual: (
        <div className="flex flex-col justify-between gap-2">
          <div className="flex items-baseline justify-between gap-1.5">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono-meta text-2xl font-semibold tracking-tight tabular-nums">
                {monthly.average !== null ? monthly.average.toFixed(1) : '—'}
              </span>
              <span className="font-mono-meta text-xs text-muted-foreground">mg/dl</span>
            </div>
            {onOpenReports && <ArrowUpRight className="size-4 text-muted-foreground" />}
          </div>
          <Badge variant="outline" className="font-mono-meta text-[10px]">
            {monthly.count} {monthly.count === 1 ? 'entry' : 'entries'}
          </Badge>
        </div>
      ),
      title: 'Previous Month Report',
      description:
        monthly.lowest !== null && monthly.highest !== null
          ? `Range ${monthly.lowest}–${monthly.highest} mg/dl`
          : 'No entries in previous month',
      onClick: onOpenReports,
      colSpan: 1,
      rowSpan: 1,
    },
  ];

  return (
    <MagicBento
      items={items}
      columns={4}
      rowHeight={185}
      gap={12}
      radius={16}
      theme={theme}
      glowColor={theme === 'dark' ? '#10b981' : '#059669'}
      enableBorderGlow
      enableSpotlight
      spotlightRadius={300}
      clickEffect
      intro
      textAutoHide
    />
  );
}
