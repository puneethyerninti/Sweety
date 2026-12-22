import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { useReadings } from '../hooks/useReadings';
import { getTodayYMD, shiftYMD } from '../lib/dates';

interface WeekStripProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Interactive 7-day calendar ribbon showing real daily completion dots
 * pulled directly from PostgreSQL readings for each visible day.
 */
export function WeekStrip({ selectedDate, onSelectDate }: WeekStripProps) {
  const today = getTodayYMD();

  // Anchor the 7-day window so selectedDate is always visible without exceeding today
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
      className="grid grid-cols-7 gap-1.5 rounded-2xl border border-ivory/15 bg-ivory/[0.07] p-1.5"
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
            className={`relative flex flex-col items-center rounded-xl px-1 py-2.5 transition-colors ${
              isSelected ? 'text-forest' : 'text-ivory/80 hover:bg-ivory/[0.08] hover:text-ivory'
            }`}
          >
            {isSelected && (
              <motion.span
                layoutId="week-strip-selected"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-ivory shadow-sm"
              />
            )}
            <span
              className={`relative z-10 text-[10px] font-medium uppercase tracking-wide ${
                isSelected ? 'text-ink-muted' : 'text-[#A9C0B0]'
              }`}
            >
              {day.weekday}
            </span>
            <span className="relative z-10 mt-1 font-display text-base font-medium tabular-nums">
              {day.dayNum}
            </span>
            {/* 4-pip completion dots */}
            <div className="relative z-10 mt-1.5 flex items-center gap-0.5">
              {[0, 1, 2, 3].map((pip) => (
                <span
                  key={pip}
                  className={`h-1 w-1 rounded-full ${
                    pip < day.count
                      ? isSelected
                        ? 'bg-coral'
                        : 'bg-[#9EC4AB]'
                      : isSelected
                        ? 'bg-line-strong'
                        : 'bg-ivory/20'
                  }`}
                />
              ))}
            </div>
            {isToday && !isSelected && (
              <span className="sr-only">(Today)</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
