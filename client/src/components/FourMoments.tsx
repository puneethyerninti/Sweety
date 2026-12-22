import { Check, Coffee, Moon, Pencil, Plus, Sun, Sunrise, Trash2 } from 'lucide-react';
import { SLOT_LIST } from '../lib/constants';
import type { Reading, ReadingSlot } from '../types';

interface FourMomentsProps {
  readings: Reading[];
  selectedDate: string;
  onAdd: (slot: ReadingSlot) => void;
  onEdit: (reading: Reading) => void;
  onDelete: (reading: Reading) => void;
}

const SLOT_ICONS: Record<ReadingSlot, typeof Sunrise> = {
  morning: Sunrise,
  after_breakfast: Coffee,
  after_lunch: Sun,
  after_dinner: Moon,
};

export function FourMoments({
  readings,
  selectedDate,
  onAdd,
  onEdit,
  onDelete,
}: FourMomentsProps) {
  const bySlot = new Map<ReadingSlot, Reading>();
  for (const r of readings) {
    bySlot.set(r.slot, r);
  }

  const recordedCount = SLOT_LIST.filter((s) => bySlot.has(s.key)).length;
  const pct = (recordedCount / 4) * 100;

  return (
    <section
      aria-labelledby="four-moments-heading"
      className="sweety-card overflow-hidden p-6 sm:p-7"
    >
      {/* Header + Completeness indicator */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-coral uppercase">
            Daily Rhythm
          </p>
          <h2
            id="four-moments-heading"
            className="font-display mt-1 text-2xl font-medium tracking-tight text-ink"
          >
            Four Moments
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Track each checkpoint across your day — one calm entry at a time.
          </p>
        </div>

        <div className="min-w-[200px] sm:text-right">
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-sm font-semibold text-forest tabular-nums">
              {recordedCount} of 4 moments recorded
            </span>
          </div>
          <div
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-sand"
            role="progressbar"
            aria-valuenow={recordedCount}
            aria-valuemin={0}
            aria-valuemax={4}
            aria-label={`${recordedCount} of 4 moments recorded`}
          >
            <div
              className="h-full rounded-full bg-forest transition-all duration-300 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-ink-muted">
            Journal completeness for {selectedDate}
          </p>
        </div>
      </div>

      {/* Connected timeline track (desktop horizontal, mobile vertical) */}
      <div className="relative mt-7">
        {/* Horizontal connector line showing cleanly in the gaps between cards on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[36px] right-[10%] left-[10%] hidden h-px bg-line-strong lg:block"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SLOT_LIST.map((slot, index) => {
            const Icon = SLOT_ICONS[slot.key];
            const reading = bySlot.get(slot.key);
            const isRecorded = Boolean(reading);

            return (
              <article
                key={slot.key}
                data-testid={`moment-card-${slot.key}`}
                className={`group relative z-10 flex flex-col rounded-2xl border p-4.5 transition-all duration-200 ${
                  isRecorded
                    ? 'border-sage-strong bg-[#eff3ef] hover:border-forest/30 hover:bg-[#e7eee7]'
                    : 'border-dashed border-line-strong bg-[#fbf9f4] hover:border-forest/40 hover:bg-paper'
                }`}
              >
                {/* Node row */}
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                      isRecorded
                        ? 'border-forest bg-forest text-ivory'
                        : 'border-line-strong bg-paper text-ink-muted group-hover:border-forest/50 group-hover:text-forest'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      isRecorded
                        ? 'bg-forest/10 text-forest'
                        : 'bg-coral-soft text-coral'
                    }`}
                  >
                    {isRecorded ? (
                      <>
                        <Check className="h-3 w-3" />
                        Recorded
                      </>
                    ) : (
                      'Pending'
                    )}
                  </span>
                </div>

                {/* Slot title */}
                <div className="mt-4">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium text-ink-muted tabular-nums">
                      0{index + 1}
                    </span>
                    <span className="text-line-strong">·</span>
                    <h3 className="text-sm font-semibold text-ink">{slot.label}</h3>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">{slot.windowHint}</p>
                </div>

                {/* Value readout */}
                <div className="mt-5 flex-1">
                  {reading ? (
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display tabular-nums text-[2.1rem] leading-none font-medium tracking-tight text-forest">
                        {reading.value}
                      </span>
                      <span className="text-xs font-medium text-sage-ink">mg/dl</span>
                    </div>
                  ) : (
                    <p className="font-display text-lg text-ink-muted/70 italic">
                      Not recorded
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-5 flex items-center gap-2 pt-3 border-t border-line/80">
                  {reading ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onEdit(reading)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-sage-strong bg-paper px-3 py-2 text-xs font-medium text-forest transition-colors hover:border-forest/40 hover:bg-ivory"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(reading)}
                        aria-label={`Delete ${slot.label} reading`}
                        className="inline-flex items-center justify-center rounded-xl border border-transparent p-2 text-ink-muted transition-colors hover:border-coral-line hover:bg-coral-soft hover:text-coral"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAdd(slot.key)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest px-3 py-2 text-xs font-medium text-ivory transition-colors hover:bg-forest-hover"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add reading
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
