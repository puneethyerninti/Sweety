import { Check, Coffee, Moon, Pencil, Plus, Sun, Sunrise, Trash2 } from 'lucide-react';
import { SLOT_LIST } from '../lib/constants';
import type { Reading, ReadingSlot } from '../types';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';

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

  const recordedCount = SLOT_LIST.filter((s) => bySlot.has(s.key)).length;
  const progressPct = (recordedCount / 4) * 100;

  return (
    <Card aria-labelledby="four-moments-heading">
      <CardHeader className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono-meta text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
            Daily Rhythm
          </p>
          <CardTitle id="four-moments-heading" className="mt-1 text-xl">
            Four Moments
          </CardTitle>
          <CardDescription className="mt-1">
            Four structured checkpoints across your day — record, adjust, or clear any moment.
          </CardDescription>
        </div>

        <div className="bg-muted/50 flex min-w-[230px] flex-col gap-2 rounded-lg border px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold tabular-nums">
              {recordedCount} of 4 moments recorded
            </span>
            <span className="font-mono-meta text-muted-foreground text-[11px] tabular-nums">
              {selectedDate}
            </span>
          </div>
          <Progress
            value={progressPct}
            aria-label={`${recordedCount} of 4 moments recorded`}
          />
        </div>
      </CardHeader>

      <CardContent className="pt-2">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SLOT_LIST.map((slot, index) => {
            const Icon = SLOT_ICONS[slot.key];
            const reading = bySlot.get(slot.key);
            const isRecorded = Boolean(reading);

            const delta =
              reading && dailyAverage !== null && readings.length >= 2
                ? Number((reading.value - dailyAverage).toFixed(1))
                : null;

            return (
              <article
                key={slot.key}
                data-testid={`moment-card-${slot.key}`}
                className={`flex h-full flex-col justify-between rounded-xl border p-4 transition-colors ${
                  isRecorded
                    ? 'bg-card border-border hover:border-ring/50'
                    : 'bg-muted/30 border-dashed border-border hover:bg-muted/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex size-8 items-center justify-center rounded-lg border ${
                        isRecorded
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background text-muted-foreground border-border'
                      }`}
                    >
                      <Icon className="size-4" />
                    </div>

                    <Badge variant={isRecorded ? 'emerald' : 'secondary'}>
                      {isRecorded ? (
                        <>
                          <Check className="size-3" />
                          Recorded
                        </>
                      ) : (
                        'Pending'
                      )}
                    </Badge>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-meta text-muted-foreground text-[11px]">
                        0{index + 1}
                      </span>
                      <span className="text-muted-foreground/50">·</span>
                      <h3 className="text-sm font-semibold">{slot.label}</h3>
                    </div>
                    <p className="text-muted-foreground mt-0.5 text-xs">{slot.windowHint}</p>
                  </div>

                  <div className="mt-5">
                    {reading ? (
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-mono-meta text-3xl font-semibold tracking-tight tabular-nums">
                            {reading.value}
                          </span>
                          <span className="font-mono-meta text-muted-foreground text-xs">
                            mg/dl
                          </span>
                        </div>
                        {delta !== null && (
                          <p className="text-muted-foreground mt-1 font-mono-meta text-[11px]">
                            {delta > 0 ? `+${delta}` : delta} vs day avg
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-sm italic">Not recorded</p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t pt-3">
                  {reading ? (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => onEdit(reading)}
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onDelete(reading)}
                        aria-label={`Delete ${slot.label} reading`}
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      className="w-full"
                      onClick={() => onAdd(slot.key)}
                    >
                      <Plus className="size-3.5" />
                      Add reading
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
