import { useMemo } from 'react';
import { useReadings } from '../hooks/useReadings';
import { getTodayYMD, shiftYMD } from '../lib/dates';

interface WeekStripProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Interactive 7-day calendar ribbon showing real daily completion pips
 * pulled from PostgreSQL readings for each visible day.
 */
export function WeekStrip({ selectedDate, onSelectDate }: WeekStripProps) {
  const today = getTodayYMD();

  const endDate = useMemo(() => {
    const plus3 = shiftYMD(selectedDate, 3);
    return plus3 > today ? today : plus3;
  }, [selectedDate, today]);

  const startDate = useMemo(() => shiftYMD(endDate, -6), [endDate]);

  const { data: weekReadings = [] } = useReadings({ from: startDate, to: endDate });

  const countsByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of weekReadings) {
      map.set(r.date, (map.get(r.date) ?? 0) + 1);
    }
    return map;
  }, [weekReadings]);

  const days = useMemo(() => {
    const list: Array<{ ymd: string; weekday: string; dayNum: number; count: number }> = [];
    for (let i = 0; i < 7; i += 1) {
      const ymd = shiftYMD(startDate, i);
      const [y, m, d] = ymd.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      list.push({
        ymd,
        weekday: SHORT_WEEKDAYS[dt.getUTCDay()],
        dayNum: d,
        count: countsByDate.get(ymd) ?? 0,
      });
    }
    return list;
  }, [startDate, countsByDate]);

  return (
    <div
      className="bg-card grid grid-cols-7 gap-1 rounded-xl border p-1 shadow-xs"
      role="group"
      aria-label="7-day journal calendar ribbon"
    >
      {days.map((day) => {
        const isSelected = day.ymd === selectedDate;
        const isToday = day.ymd === today;
        return (
          <button
            key={day.ymd}
            type="button"
            onClick={() => onSelectDate(day.ymd)}
            aria-pressed={isSelected}
            aria-label={`${day.weekday} ${day.dayNum}, ${day.count} of 4 moments recorded`}
            className={`flex flex-col items-center rounded-lg px-1 py-2 transition-colors ${
              isSelected
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
          >
            <span
              className={`font-mono-meta text-[10px] font-medium uppercase ${
                isSelected ? 'text-primary-foreground/75' : 'text-muted-foreground'
              }`}
            >
              {day.weekday}
            </span>
            <span className="mt-1 font-mono-meta text-sm font-semibold tabular-nums">
              {day.dayNum}
            </span>
            <div className="mt-1.5 flex items-center gap-0.5">
              {[0, 1, 2, 3].map((pip) => (
                <span
                  key={pip}
                  className={`size-1 rounded-full ${
                    pip < day.count
                      ? isSelected
                        ? 'bg-emerald-400 dark:bg-emerald-600'
                        : 'bg-emerald-500'
                      : isSelected
                        ? 'bg-primary-foreground/25'
                        : 'bg-border'
                  }`}
                />
              ))}
            </div>
            {isToday && !isSelected && <span className="sr-only">(Today)</span>}
          </button>
        );
      })}
    </div>
  );
}
