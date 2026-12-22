import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  formatReadableDate,
  formatRelativeDayLabel,
  getTodayYMD,
  shiftYMD,
} from '../lib/dates';
import { Button } from './ui/button';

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
      <div className="bg-card inline-flex items-center rounded-lg border p-0.5 shadow-xs">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={handlePrev}
          aria-label="Previous day"
        >
          <ChevronLeft className="size-4" />
        </Button>

        <label className="hover:bg-accent relative flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors">
          <Calendar className="text-muted-foreground size-3.5 shrink-0" />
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

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={handleNext}
          disabled={isToday}
          aria-label="Next day"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      {!isToday && (
        <Button type="button" variant="secondary" size="sm" onClick={() => onChange(today)}>
          Back to today
        </Button>
      )}
    </div>
  );
}
