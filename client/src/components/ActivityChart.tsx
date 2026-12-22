import { formatShortDate } from '../lib/dates';
import type { DailyTrendPoint } from '../types';

interface ActivityChartProps {
  points: DailyTrendPoint[];
  selectedDate: string;
}

/**
 * Minimal editorial SVG trend chart showing real daily averages
 * over the recent 14-day window ending on the selected date.
 */
export function ActivityChart({ points, selectedDate }: ActivityChartProps) {
  if (points.length === 0) {
    return (
      <div className="flex h-[170px] items-center justify-center rounded-xl border border-dashed border-line-strong bg-ivory/50 px-4 text-center text-sm text-ink-muted">
        No reading activity in the 14 days leading up to this date.
      </div>
    );
  }

  const width = 640;
  const height = 190;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const values = points.map((p) => p.average);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const minVal = Math.max(40, Math.floor((rawMin - 12) / 10) * 10);
  const maxVal = Math.min(600, Math.ceil((rawMax + 12) / 10) * 10);
  const span = Math.max(20, maxVal - minVal);

  const getX = (idx: number) =>
    points.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (points.length - 1)) * plotW;
  const getY = (val: number) => padTop + ((maxVal - val) / span) * plotH;

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(p.average).toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${getX(points.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const yTicks = [minVal, Math.round((minVal + maxVal) / 2), maxVal];
  const labelIndices =
    points.length <= 4
      ? points.map((_, i) => i)
      : [0, Math.floor((points.length - 1) / 2), points.length - 1];

  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Daily average glucose trend over recent days"
      >
        <defs>
          <linearGradient id="sweetyArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B3B2E" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#1B3B2E" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines + Y labels */}
        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#E4DDD0"
                strokeDasharray="3 4"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#76827B"
                className="tabular-nums"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        {areaPath && <path d={areaPath} fill="url(#sweetyArea)" />}

        {/* Trend line */}
        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#1B3B2E"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points */}
        {points.map((p, idx) => {
          const isSelected = p.date === selectedDate;
          const cx = getX(idx);
          const cy = getY(p.average);
          return (
            <g key={p.date}>
              <title>{`${formatShortDate(p.date)}: ${p.average.toFixed(1)} mg/dl avg (${p.count} ${p.count === 1 ? 'reading' : 'readings'})`}</title>
              <circle
                cx={cx}
                cy={cy}
                r={isSelected ? 6 : 3.8}
                fill={isSelected ? '#C96852' : '#FCFBF8'}
                stroke={isSelected ? '#C96852' : '#1B3B2E'}
                strokeWidth="2"
              />
            </g>
          );
        })}

        {/* X-axis date labels */}
        {labelIndices.map((idx) => {
          const p = points[idx];
          const x = getX(idx);
          return (
            <text
              key={p.date}
              x={x}
              y={height - 10}
              textAnchor={
                idx === 0 && points.length > 1
                  ? 'start'
                  : idx === points.length - 1 && points.length > 1
                    ? 'end'
                    : 'middle'
              }
              fontSize="11"
              fill="#76827B"
            >
              {formatShortDate(p.date)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
