import { motion } from 'framer-motion';

interface DropRhythmMeterProps {
  recordedSlots: boolean[];
  count: number;
  selectedDate: string;
}

/**
 * Signature four-droplet completeness meter echoing Sweety's four-point droplet mark.
 * Strictly indicates journal completeness — never a health score.
 */
export function DropRhythmMeter({
  recordedSlots,
  count,
  selectedDate,
}: DropRhythmMeterProps) {
  const ringRadius = 15;
  const circumference = 2 * Math.PI * ringRadius;
  const progress = count / 4;

  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-line bg-ivory/80 px-4 py-2.5">
      {/* Subtle animated SVG ring */}
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
        <svg viewBox="0 0 38 38" className="h-10 w-10 -rotate-90" aria-hidden="true">
          <circle
            cx="19"
            cy="19"
            r={ringRadius}
            fill="none"
            stroke="#E4DDD0"
            strokeWidth="3"
          />
          <motion.circle
            cx="19"
            cy="19"
            r={ringRadius}
            fill="none"
            stroke="#1B3B2E"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference * (1 - progress) }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <span className="absolute font-display text-xs font-semibold text-forest tabular-nums">
          {count}/4
        </span>
      </div>

      {/* Text + 4 teardrop pips */}
      <div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-forest tabular-nums">
            {count} of 4 moments recorded
          </span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <div
            className="flex items-center gap-1.5"
            role="progressbar"
            aria-valuenow={count}
            aria-valuemin={0}
            aria-valuemax={4}
            aria-label={`${count} of 4 moments recorded`}
          >
            {recordedSlots.map((filled, idx) => (
              <motion.svg
                key={idx}
                width="10"
                height="13"
                viewBox="0 0 10 13"
                fill="none"
                aria-hidden="true"
                initial={false}
                animate={{
                  scale: filled ? 1 : 0.88,
                  opacity: filled ? 1 : 0.65,
                }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              >
                <path
                  d="M5 0.6C5 0.6 9 5.2 9 8.1C9 10.4 7.2 12.2 5 12.2C2.8 12.2 1 10.4 1 8.1C1 5.2 5 0.6 5 0.6Z"
                  fill={filled ? '#1B3B2E' : '#EFEAE0'}
                  stroke={filled ? '#1B3B2E' : '#C9BFB0'}
                  strokeWidth="1"
                />
                {filled && <circle cx="5" cy="8.2" r="1.3" fill="#C96852" />}
              </motion.svg>
            ))}
          </div>
          <span className="text-[11px] text-ink-muted tabular-nums">
            {selectedDate}
          </span>
        </div>
      </div>
    </div>
  );
}
