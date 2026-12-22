import { motion } from 'framer-motion';
import { CountUpNumber } from './motion/CountUpNumber';
import { SpotlightSurface } from './motion/SpotlightSurface';

interface StatCardProps {
  label: string;
  value: number | null;
  unit?: string;
  subtitle?: string;
  tone?: 'default' | 'sage' | 'accent';
  format?: 'integer' | 'decimal';
  delay?: number;
}

export function StatCard({
  label,
  value,
  unit = 'mg/dl',
  subtitle,
  tone = 'default',
  format = 'integer',
  delay = 0,
}: StatCardProps) {
  const isDark = tone === 'accent';
  const surfaceClass =
    tone === 'sage'
      ? 'bg-sage border-sage-strong'
      : isDark
        ? 'bg-forest border-forest text-ivory shadow-[0_12px_28px_-14px_rgba(27,59,46,0.42)]'
        : 'bg-paper border-line shadow-[var(--shadow-card)]';

  const spotlightColor = isDark
    ? 'rgba(248, 245, 238, 0.11)'
    : 'rgba(27, 59, 46, 0.055)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      className="h-full"
    >
      <SpotlightSurface
        spotlightColor={spotlightColor}
        className={`h-full rounded-2xl border p-5 transition-colors ${surfaceClass}`}
      >
        <p
          className={`text-xs font-medium tracking-wide uppercase ${
            isDark ? 'text-[#B9CFC0]' : 'text-ink-muted'
          }`}
        >
          {label}
        </p>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          {value === null ? (
            <span
              className={`font-display tabular-nums text-3xl font-medium leading-none tracking-tight ${
                isDark ? 'text-ivory/60' : 'text-ink-muted'
              }`}
            >
              —
            </span>
          ) : (
            <CountUpNumber
              value={value}
              decimals={format === 'decimal' ? 1 : 0}
              className={`font-display text-3xl font-medium leading-none tracking-tight ${
                isDark ? 'text-ivory' : 'text-ink'
              }`}
            />
          )}
          {value !== null && unit && (
            <span
              className={`text-xs font-medium ${
                isDark ? 'text-[#B9CFC0]' : 'text-ink-muted'
              }`}
            >
              {unit}
            </span>
          )}
        </div>
        {subtitle && (
          <p
            className={`mt-2 text-xs ${
              isDark ? 'text-[#B9CFC0]' : 'text-ink-secondary'
            }`}
          >
            {subtitle}
          </p>
        )}
      </SpotlightSurface>
    </motion.div>
  );
}
