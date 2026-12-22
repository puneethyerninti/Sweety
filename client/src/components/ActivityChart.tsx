import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatReadableDate, formatShortDate } from '../lib/dates';
import type { DailyTrendPoint } from '../types';

interface ActivityChartProps {
  points: DailyTrendPoint[];
  selectedDate: string;
  onSelectDate?: (date: string) => void;
}

/**
 * Interactive editorial SVG trend chart showing real daily averages
 * with animated path drawing, hover crosshair, floating tooltip, and
 * click-to-jump date navigation.
 */
export function ActivityChart({ points, selectedDate, onSelectDate }: ActivityChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="flex h-[190px] items-center justify-center rounded-xl border border-dashed border-line-strong bg-ivory/50 px-4 text-center text-sm text-ink-muted">
        No reading activity in the 14 days leading up to this date.
      </div>
    );
  }

  const width = 640;
  const height = 205;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 22;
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

  const hoveredPoint = hoveredIdx !== null ? points[hoveredIdx] : null;
  const hoverPctX = hoveredIdx !== null ? (getX(hoveredIdx) / width) * 100 : 0;
  const hoverPctY = hoveredPoint ? (getY(hoveredPoint.average) / height) * 100 : 0;

  return (
    <div className="relative w-full select-none" onMouseLeave={() => setHoveredIdx(null)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Daily average glucose trend over recent days"
      >
        <defs>
          <linearGradient id="sweetyArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B3B2E" stopOpacity="0.16" />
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

        {/* Hover crosshair */}
        {hoveredIdx !== null && (
          <line
            x1={getX(hoveredIdx)}
            y1={padTop}
            x2={getX(hoveredIdx)}
            y2={padTop + plotH}
            stroke="#C96852"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.6"
          />
        )}

        {/* Area fill */}
        {areaPath && (
          <motion.path
            d={areaPath}
            fill="url(#sweetyArea)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.25 }}
          />
        )}

        {/* Animated Trend line */}
        {points.length > 1 && (
          <motion.path
            key={linePath}
            d={linePath}
            fill="none"
            stroke="#1B3B2E"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          />
        )}

        {/* Data points + generous hit targets */}
        {points.map((p, idx) => {
          const isSelected = p.date === selectedDate;
          const isHovered = idx === hoveredIdx;
          const cx = getX(idx);
          const cy = getY(p.average);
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
                  r={isHovered ? 10 : 9}
                  fill="#C96852"
                  opacity="0.16"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? 6 : isSelected ? 5.5 : 3.8}
                fill={isSelected || isHovered ? '#C96852' : '#FCFBF8'}
                stroke={isSelected || isHovered ? '#C96852' : '#1B3B2E'}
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
              top: `${Math.max(0, hoverPctY - 28)}%`,
              transform: 'translate(-50%, -100%)',
            }}
          >
            <p className="text-[10px] font-medium text-[#B9CFC0] whitespace-nowrap">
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
