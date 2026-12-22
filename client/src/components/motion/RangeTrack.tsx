import { motion } from 'framer-motion';

interface RangeTrackProps {
  low: number;
  high: number;
  average: number;
  label?: string;
}

/**
 * Purely descriptive visual marker showing where the average sits between
 * the user's own logged lowest and highest values in the period.
 * Does NOT apply medical thresholds or diagnoses.
 */
export function RangeTrack({ low, high, average, label = 'Logged span' }: RangeTrackProps) {
  const span = high - low;
  const pct = span <= 0 ? 50 : Math.max(2, Math.min(98, ((average - low) / span) * 100));

  return (
    <div className="mt-5 rounded-xl border border-line bg-ivory/75 px-4 py-3.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-ink-muted uppercase tracking-wide">{label}</span>
        <span className="text-ink-secondary tabular-nums">
          Low <strong className="font-semibold text-ink">{low}</strong> · Avg{' '}
          <strong className="font-semibold text-forest">{average.toFixed(1)}</strong> · High{' '}
          <strong className="font-semibold text-ink">{high}</strong> mg/dl
        </span>
      </div>
      <div className="relative mt-3 h-2 w-full rounded-full bg-sand">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-sage-strong via-[#9DB6A5] to-forest/75"
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.div
          className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-paper bg-coral shadow-sm"
          initial={{ left: '0%', scale: 0.6 }}
          animate={{ left: `${pct}%`, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          title={`Average ${average.toFixed(1)} mg/dl`}
        />
      </div>
    </div>
  );
}
