import { BrandMark } from '../BrandMark';
import MagicBento, { buildBentoCurve, type MagicBentoItem } from '../MagicBento';
import { Badge } from '../ui/badge';

interface AuthAmbientPanelProps {
  eyebrow: string;
  headline: string;
  description: string;
}

const SAMPLE_CURVE_VALUES = [96, 118, 108, 132, 114, 126, 110];
const SAMPLE_BARS = [
  { label: 'Morning', value: 92, pct: 62 },
  { label: 'Breakfast', value: 128, pct: 86 },
  { label: 'Lunch', value: 134, pct: 90 },
  { label: 'Dinner', value: 118, pct: 79 },
];

function GlucoseCurvePreview() {
  const shape = buildBentoCurve(SAMPLE_CURVE_VALUES, 360, 72);
  return (
    <div className="magic-bento__chart">
      <div className="magic-bento__figure">
        <span className="magic-bento__figure-value font-mono-meta">110.0 mg/dl</span>
        <span className="magic-bento__figure-note">7-day rhythm</span>
      </div>
      <div className="magic-bento__plot">
        <svg viewBox="0 0 360 72" preserveAspectRatio="none" aria-hidden="true">
          <path className="magic-bento__chart-area" d={shape.area} />
          <path className="magic-bento__chart-line" d={shape.line} pathLength={1} />
        </svg>
      </div>
    </div>
  );
}

function MomentsBarsPreview() {
  return (
    <div className="magic-bento__bars">
      <div className="magic-bento__figure">
        <span className="magic-bento__figure-value font-mono-meta">4 / 4</span>
        <span className="magic-bento__figure-note">Daily checkpoints</span>
      </div>
      <div className="magic-bento__bars-plot">
        {SAMPLE_BARS.map((bar, index) => (
          <span
            key={bar.label}
            className="magic-bento__bar"
            data-peak={bar.value === 134 ? '' : undefined}
            style={{ '--h': bar.pct / 100, '--i': index } as React.CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}

const PREVIEW_ITEMS: MagicBentoItem[] = [
  {
    id: 'preview-analytics',
    label: 'Trajectory',
    title: '14-Day Clarity',
    description: 'Interactive glucose curve across your daily moments.',
    visual: <GlucoseCurvePreview />,
    colSpan: 2,
    rowSpan: 1,
  },
  {
    id: 'preview-bars',
    label: 'Four Moments',
    title: 'Daily Checkpoint Distribution',
    description: 'Morning, breakfast, lunch, and dinner logged in mg/dl.',
    visual: <MomentsBarsPreview />,
    colSpan: 2,
    rowSpan: 1,
  },
];

export function AuthAmbientPanel({ eyebrow, headline, description }: AuthAmbientPanelProps) {
  return (
    <div className="relative hidden flex-col justify-between border-r border-zinc-800 bg-zinc-950 p-10 text-zinc-50 lg:flex">
      <div className="flex items-center gap-3">
        <BrandMark size={34} />
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold tracking-tight">Sweety</span>
          <Badge variant="outline" className="border-zinc-700 font-mono-meta text-[10px] text-zinc-400">
            Journal
          </Badge>
        </div>
      </div>

      <div className="mx-auto w-full max-w-lg space-y-6">
        <div className="space-y-3">
          <p className="font-mono-meta text-xs font-medium tracking-wider text-emerald-400 uppercase">
            {eyebrow}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
            {headline}
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400">{description}</p>
        </div>

        <MagicBento
          items={PREVIEW_ITEMS}
          columns={2}
          rowHeight={170}
          gap={12}
          radius={14}
          theme="dark"
          glowColor="#10b981"
          enableBorderGlow
          enableSpotlight
          spotlightRadius={260}
          clickEffect
        />
      </div>

      <p className="text-xs text-zinc-500">
        Personal glucose tracking journal · Not intended for medical advice or diagnosis.
      </p>
    </div>
  );
}
