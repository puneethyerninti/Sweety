interface StatCardProps {
  label: string;
  value: number | null;
  unit?: string;
  subtitle?: string;
  tone?: 'default' | 'sage' | 'accent';
  format?: 'integer' | 'decimal';
}

export function StatCard({
  label,
  value,
  unit = 'mg/dl',
  subtitle,
  tone = 'default',
  format = 'integer',
}: StatCardProps) {
  const surfaceClass =
    tone === 'sage'
      ? 'bg-sage border-sage-strong'
      : tone === 'accent'
        ? 'bg-forest border-forest text-ivory'
        : 'bg-paper border-line';

  const isDark = tone === 'accent';
  const displayValue =
    value === null
      ? '—'
      : format === 'decimal'
        ? value.toFixed(1)
        : String(value);

  return (
    <div
      className={`rounded-2xl border p-5 transition-colors ${surfaceClass}`}
    >
      <p
        className={`text-xs font-medium tracking-wide uppercase ${
          isDark ? 'text-[#B9CFC0]' : 'text-ink-muted'
        }`}
      >
        {label}
      </p>
      <div className="mt-2.5 flex items-baseline gap-1.5">
        <span
          className={`font-display tabular-nums text-3xl font-medium leading-none tracking-tight ${
            isDark ? 'text-ivory' : value === null ? 'text-ink-muted' : 'text-ink'
          }`}
        >
          {displayValue}
        </span>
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
    </div>
  );
}
