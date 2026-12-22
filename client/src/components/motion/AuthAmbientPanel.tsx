import { BrandMark } from '../BrandMark';
import MagicBento, { type MagicBentoItem } from '../MagicBento';
import { Badge } from '../ui/badge';

interface AuthAmbientPanelProps {
  eyebrow: string;
  headline: string;
  description: string;
}

const PREVIEW_ITEMS: MagicBentoItem[] = [
  {
    id: 'preview-analytics',
    label: 'Trend',
    title: '14-Day Clarity',
    description: 'Interactive glucose curve across your daily moments.',
    visual: 'analytics',
    colSpan: 2,
    rowSpan: 1,
  },
  {
    id: 'preview-bars',
    label: 'Summary',
    title: 'Weekly Distribution',
    description: 'At-a-glance period averages.',
    visual: 'dashboard',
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
          <Badge variant="outline" className="border-zinc-700 text-zinc-400 font-mono-meta text-[10px]">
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
