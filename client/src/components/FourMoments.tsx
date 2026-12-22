import { motion } from 'framer-motion';
import { Check, Coffee, Moon, Pencil, Plus, Sun, Sunrise, Trash2 } from 'lucide-react';
import { SLOT_LIST } from '../lib/constants';
import type { Reading, ReadingSlot } from '../types';
import { CountUpNumber } from './motion/CountUpNumber';
import { DropRhythmMeter } from './motion/DropRhythmMeter';
import { SpotlightSurface } from './motion/SpotlightSurface';

interface FourMomentsProps {
  readings: Reading[];
  selectedDate: string;
  dailyAverage?: number | null;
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
  dailyAverage = null,
  onAdd,
  onEdit,
  onDelete,
}: FourMomentsProps) {
  const bySlot = new Map<ReadingSlot, Reading>();
  for (const r of readings) {
    bySlot.set(r.slot, r);
  }

  const recordedFlags = SLOT_LIST.map((s) => bySlot.has(s.key));
  const recordedCount = recordedFlags.filter(Boolean).length;

  return (
    <motion.section
      aria-labelledby="four-moments-heading"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="sweety-card overflow-hidden p-6 sm:p-7"
    >
      {/* Header + Signature four-droplet completeness meter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono-meta text-[11px] font-medium tracking-[0.14em] text-coral uppercase">
            Daily Rhythm
          </p>
          <h2
            id="four-moments-heading"
            className="font-display mt-1 text-2xl font-medium tracking-tight text-ink sm:text-[1.65rem]"
          >
            Four Moments
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Four structured checkpoints across your day — record, adjust, or clear any moment.
          </p>
        </div>

        <DropRhythmMeter
          recordedSlots={recordedFlags}
          count={recordedCount}
          selectedDate={selectedDate}
        />
      </div>

      {/* Connected timeline track */}
      <div className="relative mt-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[38px] right-[10%] left-[10%] hidden h-px bg-line-strong lg:block"
        />

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {SLOT_LIST.map((slot, index) => {
            const Icon = SLOT_ICONS[slot.key];
            const reading = bySlot.get(slot.key);
            const isRecorded = Boolean(reading);

            // Descriptive arithmetic comparison against day's own average (when >=2 readings exist)
            const delta =
              reading && dailyAverage !== null && readings.length >= 2
                ? Number((reading.value - dailyAverage).toFixed(1))
                : null;

            return (
              <motion.article
                key={slot.key}
                data-testid={`moment-card-${slot.key}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: 0.12 + index * 0.055,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -3 }}
                className="relative z-10 h-full"
              >
                <SpotlightSurface
                  spotlightColor={
                    isRecorded
                      ? 'rgba(19, 42, 32, 0.06)'
                      : 'rgba(200, 95, 71, 0.06)'
                  }
                  className={`group flex h-full flex-col rounded-2xl border p-5 transition-colors duration-200 ${
                    isRecorded
                      ? 'border-sage-strong bg-[#EDF2ED] hover:border-forest/35'
                      : 'border-dashed border-line-strong bg-[#FAF7F0] hover:border-forest/40 hover:bg-paper'
                  }`}
                >
                  <div className="flex h-full flex-col">
                    {/* Node row */}
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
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
                        <span className="font-mono-meta text-[10px] font-medium text-ink-muted">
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
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <CountUpNumber
                              value={reading.value}
                              className="font-display text-[2.2rem] leading-none font-medium tracking-tight text-forest"
                            />
                            <span className="font-mono-meta text-[11px] text-sage-ink">
                              mg/dl
                            </span>
                          </div>
                          {delta !== null && (
                            <p className="mt-1.5 font-mono-meta text-[11px] text-ink-muted">
                              {delta > 0 ? `+${delta}` : delta} vs day avg
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="font-display text-lg text-ink-muted/70 italic">
                          Not recorded
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="mt-5 flex items-center gap-2 border-t border-line/80 pt-3">
                      {reading ? (
                        <>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => onEdit(reading)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-sage-strong bg-paper px-3 py-2 text-xs font-medium text-forest transition-colors hover:border-forest/40 hover:bg-ivory"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.93 }}
                            onClick={() => onDelete(reading)}
                            aria-label={`Delete ${slot.label} reading`}
                            className="inline-flex items-center justify-center rounded-xl border border-transparent p-2 text-ink-muted transition-colors hover:border-coral-line hover:bg-coral-soft hover:text-coral"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </motion.button>
                        </>
                      ) : (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => onAdd(slot.key)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest px-3 py-2 text-xs font-medium text-ivory transition-colors hover:bg-forest-hover"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add reading
                        </motion.button>
                      )}
                    </div>
                  </div>
                </SpotlightSurface>
              </motion.article>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
