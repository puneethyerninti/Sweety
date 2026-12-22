import { Calendar } from 'lucide-react';
import { formatReadableDate } from '../lib/dates';
import { Label } from './ui/label';

interface DatePillInputProps {
  id: string;
  label: string;
  value: string;
  min?: string;
  max?: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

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
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-muted-foreground text-xs">
        {label}
      </Label>
      <div className="border-input bg-background hover:border-ring/60 focus-within:border-ring focus-within:ring-ring/50 relative flex h-9 items-center justify-between gap-2 rounded-md border px-3 text-sm shadow-xs transition-colors focus-within:ring-[3px]">
        <span className={value ? 'font-medium tabular-nums' : 'text-muted-foreground'}>
          {value ? formatReadableDate(value) : placeholder}
        </span>
        <Calendar className="text-muted-foreground size-4 shrink-0" />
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
