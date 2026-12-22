import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  formatReadableDate,
  formatRelativeDayLabel,
  getTodayYMD,
  shiftYMD,
} from '../lib/dates';

interface DateNavigatorProps {
  date: string;
  onChange: (nextDate: string) => void;
  compact?: boolean;
}

export function DateNavigator({ date, onChange, compact = false }: DateNavigatorProps) {
  const today = getTodayYMD();
  const isToday = date >= today;
  const relLabel = formatRelativeDayLabel(date);

  const handlePrev = () => onChange(shiftYMD(date, -1));
  const handleNext = () => {
    const next = shiftYMD(date, 1);
    if (next <= today) onChange(next);
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center rounded-full border border-line bg-paper p-1 shadow-[0_1px_2px_rgba(19,42,32,0.04)]">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous day"
          className="rounded-full p-2 text-ink-secondary transition-colors hover:bg-sand hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <label className="relative flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-ivory">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-forest" />
          <span className="tabular-nums whitespace-nowrap">
            {compact ? formatReadableDate(date) : relLabel}
          </span>
          <input
            type="date"
            aria-label="Select date"
            value={date}
            max={today}
            onChange={(e) => {
              const val = e.target.value;
              if (val && val <= today) {
                onChange(val);
              }
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>

        <button
          type="button"
          onClick={handleNext}
          disabled={isToday}
          aria-label="Next day"
          className="rounded-full p-2 text-ink-secondary transition-colors hover:bg-sand hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {!isToday && (
        <button
          type="button"
          onClick={() => onChange(today)}
          className="rounded-full border border-sage-strong bg-sage px-3.5 py-2 text-xs font-semibold text-sage-ink transition-colors hover:bg-sage-strong"
        >
          Back to today
        </button>
      )}
    </div>
  );
}
