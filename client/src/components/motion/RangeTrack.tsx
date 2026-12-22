interface RangeTrackProps {
  low: number;
  high: number;
  average: number;
  label?: string;
}

/**
 * Purely descriptive visual marker showing where the average sits between
 * the user's own logged lowest and highest values in the period.
 */
export function RangeTrack({ low, high, average, label = 'Logged span' }: RangeTrackProps) {
  const span = high - low;
  const pct = span <= 0 ? 50 : Math.max(3, Math.min(97, ((average - low) / span) * 100));

  return (
    <div className="bg-muted/40 mt-5 rounded-lg border px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono-meta text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
        <span className="text-muted-foreground font-mono-meta tabular-nums">
          Low <strong className="text-foreground font-semibold">{low}</strong> · Avg{' '}
          <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">
            {average.toFixed(1)}
          </strong>{' '}
          · High <strong className="text-foreground font-semibold">{high}</strong> mg/dl
        </span>
      </div>
      <div className="bg-muted relative mt-3 h-2 w-full rounded-full">
        <div className="h-full w-full rounded-full bg-emerald-500/30" />
        <div
          className="border-background absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-emerald-500 shadow-xs transition-all duration-500"
          style={{ left: `${pct}%` }}
          title={`Average ${average.toFixed(1)} mg/dl`}
        />
      </div>
    </div>
  );
}
