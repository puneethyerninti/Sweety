import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Coffee, Moon, Sun, Sunrise } from 'lucide-react';
import { ApiError } from '../lib/api';
import { SLOT_LIST } from '../lib/constants';
import { getTodayYMD } from '../lib/dates';
import { readingFormSchema, type ReadingFormValues } from '../lib/validation';
import { useCreateReading, useReadings, useUpdateReading } from '../hooks/useReadings';
import type { Reading, ReadingSlot } from '../types';
import { useToast } from './Toast';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface ReadingModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialDate: string;
  initialSlot?: ReadingSlot;
  reading?: Reading | null;
  onClose: () => void;
}

const SLOT_ICONS: Record<ReadingSlot, typeof Sunrise> = {
  morning: Sunrise,
  after_breakfast: Coffee,
  after_lunch: Sun,
  after_dinner: Moon,
};

export function ReadingModal({
  open,
  mode,
  initialDate,
  initialSlot = 'morning',
  reading,
  onClose,
}: ReadingModalProps) {
  const { showToast } = useToast();
  const createMutation = useCreateReading();
  const updateMutation = useUpdateReading();
  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const today = getTodayYMD();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ReadingFormValues>({
    resolver: zodResolver(readingFormSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      date: initialDate,
      slot: initialSlot,
      value: '',
    },
  });

  const watchedDate = watch('date');
  const watchedSlot = watch('slot');

  const { data: dayReadings = [] } = useReadings(
    { date: watchedDate },
    { enabled: Boolean(open && /^\d{4}-\d{2}-\d{2}$/.test(watchedDate || '')) },
  );

  const takenSlots = useMemo(() => {
    const set = new Set<ReadingSlot>();
    for (const r of dayReadings) {
      if (mode === 'edit' && reading && r.id === reading.id) continue;
      set.add(r.slot);
    }
    return set;
  }, [dayReadings, mode, reading]);

  const isDayFull = mode === 'create' && takenSlots.size >= 4;

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && reading) {
      reset({
        date: reading.date,
        slot: reading.slot,
        value: String(reading.value),
      });
    } else {
      reset({
        date: initialDate,
        slot: initialSlot,
        value: '',
      });
    }
  }, [open, mode, reading, initialDate, initialSlot, reset]);

  const onSubmit = async (values: ReadingFormValues) => {
    const numericValue = Number(values.value.trim());

    try {
      if (mode === 'edit' && reading) {
        await updateMutation.mutateAsync({
          id: reading.id,
          date: values.date,
          slot: values.slot,
          value: numericValue,
        });
        showToast('Reading updated.');
      } else {
        await createMutation.mutateAsync({
          date: values.date,
          slot: values.slot,
          value: numericValue,
        });
        showToast('Reading recorded.');
      }
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) {
          for (const [field, message] of Object.entries(err.fieldErrors)) {
            if (field === 'date' || field === 'slot' || field === 'value') {
              setError(field, { type: 'server', message });
            }
          }
        }
        setError('root', { type: 'server', message: err.message });
      } else {
        setError('root', {
          type: 'server',
          message: 'Unable to save reading. Please try again.',
        });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <p className="font-mono-meta text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
            {mode === 'edit' ? 'Update Entry' : 'New Entry'}
          </p>
          <DialogTitle id="reading-modal-title">
            {mode === 'edit' ? 'Edit reading' : 'Record a reading'}
          </DialogTitle>
          <DialogDescription>
            Choose the calendar date, daily checkpoint, and glucose value in mg/dl.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {isDayFull && (
            <div
              role="alert"
              className="border-destructive/40 bg-destructive/10 text-destructive rounded-lg border px-3.5 py-2.5 text-sm"
            >
              You can add only 4 readings per day.
            </div>
          )}
          {errors.root?.message && (
            <div
              role="alert"
              className="border-destructive/40 bg-destructive/10 text-destructive rounded-lg border px-3.5 py-2.5 text-sm"
            >
              {errors.root.message}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="reading-date">Date</Label>
            <Input
              id="reading-date"
              type="date"
              max={today}
              aria-invalid={Boolean(errors.date)}
              {...register('date')}
              className="tabular-nums"
            />
            {errors.date && (
              <p role="alert" className="text-destructive text-xs font-medium">
                {errors.date.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reading-slot">Time slot</Label>
            <select id="reading-slot" {...register('slot')} className="sr-only" tabIndex={-1}>
              {SLOT_LIST.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
            <div
              className="grid grid-cols-2 gap-2"
              role="radiogroup"
              aria-label="Choose time slot"
            >
              {SLOT_LIST.map((s) => {
                const Icon = SLOT_ICONS[s.key];
                const selected = watchedSlot === s.key;
                const alreadyLogged = takenSlots.has(s.key);
                return (
                  <button
                    key={s.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setValue('slot', s.key, { shouldValidate: true })}
                    className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                      selected
                        ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                        : 'border-border bg-card hover:bg-accent hover:text-accent-foreground'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <Icon
                        className={`size-3.5 ${
                          selected ? 'text-emerald-400 dark:text-emerald-600' : 'text-muted-foreground'
                        }`}
                      />
                      {alreadyLogged && (
                        <Badge
                          variant={selected ? 'secondary' : 'outline'}
                          className="h-4 px-1.5 text-[10px]"
                        >
                          <Check className="size-2.5" />
                          Saved
                        </Badge>
                      )}
                    </div>
                    <span className="mt-1.5 text-xs font-medium leading-tight">
                      {s.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.slot && (
              <p role="alert" className="text-destructive text-xs font-medium">
                {errors.slot.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reading-value">Glucose value (mg/dl)</Label>
            <div className="relative">
              <Input
                id="reading-value"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                placeholder="e.g. 118"
                aria-invalid={Boolean(errors.value)}
                {...register('value')}
                className="pr-16 font-mono-meta text-base font-semibold tabular-nums"
              />
              <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 font-mono-meta text-xs">
                mg/dl
              </span>
            </div>
            {errors.value ? (
              <p role="alert" className="text-destructive text-xs font-medium">
                {errors.value.message}
              </p>
            ) : (
              <p className="text-muted-foreground text-xs">
                Whole number between 40 and 600 mg/dl.
              </p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving…'
                : mode === 'edit'
                  ? 'Save changes'
                  : 'Save reading'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
