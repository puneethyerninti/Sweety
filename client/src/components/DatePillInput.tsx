import { Calendar } from 'lucide-react';
import { formatReadableDate } from '../lib/dates';

interface DatePillInputProps {
  id: string;
  label: string;
  value: string;
  min?: string;
  max?: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

/**
 * Clean custom-formatted date picker control that hides raw browser dd-mm-yyyy
 * placeholders behind readable editorial formatting while preserving native picker accessibility.
 */
export function DatePillInput({
  id,
  label,
  value,
  min,
  max,
  placeholder = 'Any date',
  onChange,
}: DatePillInputProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-[11px] font-medium text-ink-muted uppercase tracking-wider">
        {label}
      </label>
      <div className="relative mt-1.5 flex h-[40px] items-center justify-between gap-2 rounded-xl border border-line bg-ivory/75 px-3.5 text-sm transition-colors hover:border-line-strong focus-within:border-forest-soft focus-within:bg-paper">
        <span className={value ? 'font-medium text-ink tabular-nums' : 'text-ink-muted'}>
          {value ? formatReadableDate(value) : placeholder}
        </span>
        <Calendar className="h-4 w-4 shrink-0 text-ink-muted" />
        <input
          id={id}
          type="date"
          value={value}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  );
}
