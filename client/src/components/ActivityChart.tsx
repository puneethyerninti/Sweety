import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatReadableDate, formatShortDate } from '../lib/dates';
import type { DailyTrendPoint } from '../types';

interface ActivityChartProps {
  points: DailyTrendPoint[];
  selectedDate: string;
  onSelectDate?: (date: string) => void;
}

/**
 * Generates a smooth monotone-like cubic Bezier SVG path through points.
 */
function buildSmoothPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  if (coords.length === 2) {
    return `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)} L ${coords[1].x.toFixed(1)} ${coords[1].y.toFixed(1)}`;
  }

  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i += 1) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function ActivityChart({ points, selectedDate, onSelectDate }: ActivityChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center rounded-2xl border border-dashed border-line-strong bg-ivory/60 px-4 text-center text-sm text-ink-muted">
        No reading activity in the 14 days leading up to this date.
      </div>
    );
  }

  const width = 660;
  const height = 212;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 24;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const values = points.map((p) => p.average);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const minVal = Math.max(40, Math.floor((rawMin - 14) / 10) * 10);
  const maxVal = Math.min(600, Math.ceil((rawMax + 14) / 10) * 10);
  const span = Math.max(20, maxVal - minVal);
  const overallAvg = values.reduce((a, b) => a + b, 0) / values.length;

  const getX = (idx: number) =>
    points.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (points.length - 1)) * plotW;
  const getY = (val: number) => padTop + ((maxVal - val) / span) * plotH;

  const coords = points.map((p, idx) => ({ x: getX(idx), y: getY(p.average) }));
  const linePath = buildSmoothPath(coords);
  const areaPath =
    points.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const yTicks = [minVal, Math.round((minVal + maxVal) / 2), maxVal];
  const avgY = getY(overallAvg);
  const labelIndices =
    points.length <= 4
      ? points.map((_, i) => i)
      : [0, Math.floor((points.length - 1) / 2), points.length - 1];

  const hoveredPoint = hoveredIdx !== null ? points[hoveredIdx] : null;
  const hoverPctX = hoveredIdx !== null ? (coords[hoveredIdx].x / width) * 100 : 0;
  const hoverPctY = hoveredIdx !== null ? (coords[hoveredIdx].y / height) * 100 : 0;

  return (
    <div className="relative w-full select-none" onMouseLeave={() => setHoveredIdx(null)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Daily average glucose spline trend over recent days"
      >
        <defs>
          <linearGradient id="sweetySplineFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#132A20" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#132A20" stopOpacity="0.01" />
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
                stroke="#E2DBCD"
                strokeDasharray="2 4"
              />
              <text
                x={padLeft - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="#738079"
                className="font-mono-meta"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Period average dashed baseline */}
        {points.length > 1 && (
          <g>
            <line
              x1={padLeft}
              y1={avgY}
              x2={width - padRight}
              y2={avgY}
              stroke="#C85F47"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.45"
            />
            <text
              x={width - padRight}
              y={avgY - 5}
              textAnchor="end"
              fontSize="9.5"
              fill="#C85F47"
              opacity="0.85"
              className="font-mono-meta"
            >
              14d avg {overallAvg.toFixed(1)}
            </text>
          </g>
        )}

        {/* Hover crosshair */}
        {hoveredIdx !== null && (
          <line
            x1={coords[hoveredIdx].x}
            y1={padTop}
            x2={coords[hoveredIdx].x}
            y2={padTop + plotH}
            stroke="#C85F47"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.6"
          />
        )}

        {/* Area fill */}
        {areaPath && (
          <motion.path
            d={areaPath}
            fill="url(#sweetySplineFill)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.2 }}
          />
        )}

        {/* Smooth cubic spline path */}
        {points.length > 1 && (
          <motion.path
            key={linePath}
            d={linePath}
            fill="none"
            stroke="#132A20"
            strokeWidth="2.4"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          />
        )}

        {/* Data points */}
        {points.map((p, idx) => {
          const isSelected = p.date === selectedDate;
          const isHovered = idx === hoveredIdx;
          const { x: cx, y: cy } = coords[idx];
          return (
            <g
              key={p.date}
              className={onSelectDate ? 'cursor-pointer' : undefined}
              onMouseEnter={() => setHoveredIdx(idx)}
              onClick={() => onSelectDate?.(p.date)}
            >
              <circle cx={cx} cy={cy} r={14} fill="transparent" />
              {(isSelected || isHovered) && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 10 : 8.5}
                  fill="#C85F47"
                  opacity="0.18"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? 5.8 : isSelected ? 5 : 3.5}
                fill={isSelected || isHovered ? '#C85F47' : '#FFFDF9'}
                stroke={isSelected || isHovered ? '#C85F47' : '#132A20'}
                strokeWidth="2"
              />
            </g>
          );
        })}

        {/* X-axis date labels */}
        {labelIndices.map((idx) => {
          const p = points[idx];
          const x = coords[idx].x;
          return (
            <text
              key={p.date}
              x={x}
              y={height - 8}
              textAnchor={
                idx === 0 && points.length > 1
                  ? 'start'
                  : idx === points.length - 1 && points.length > 1
                    ? 'end'
                    : 'middle'
              }
              fontSize="10"
              fill="#738079"
              className="font-mono-meta"
            >
              {formatShortDate(p.date)}
            </text>
          );
        })}
      </svg>

      {/* Floating interactive tooltip */}
      <AnimatePresence>
        {hoveredPoint && (
          <motion.div
            key={hoveredPoint.date}
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute z-20 rounded-xl border border-line bg-forest px-3 py-2 text-ivory shadow-[var(--shadow-popover)]"
            style={{
              left: `${Math.min(82, Math.max(18, hoverPctX))}%`,
              top: `${Math.max(0, hoverPctY - 26)}%`,
              transform: 'translate(-50%, -100%)',
            }}
          >
            <p className="font-mono-meta text-[10px] text-[#B9CFC0] whitespace-nowrap">
              {formatReadableDate(hoveredPoint.date)}
            </p>
            <p className="mt-0.5 flex items-baseline gap-1 whitespace-nowrap">
              <span className="font-display text-sm font-semibold tabular-nums">
                {hoveredPoint.average.toFixed(1)}
              </span>
              <span className="text-[10px] text-[#DCE7DF]">
                mg/dl · {hoveredPoint.count} {hoveredPoint.count === 1 ? 'entry' : 'entries'}
              </span>
            </p>
            {onSelectDate && hoveredPoint.date !== selectedDate && (
              <p className="mt-0.5 text-[9px] text-[#E6A391]">Click to open day</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
