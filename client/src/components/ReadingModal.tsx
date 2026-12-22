import { useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Coffee, Moon, Sun, Sunrise, X } from 'lucide-react';
import { ApiError } from '../lib/api';
import { SLOT_LIST } from '../lib/constants';
import { getTodayYMD } from '../lib/dates';
import { readingFormSchema, type ReadingFormValues } from '../lib/validation';
import { useCreateReading, useReadings, useUpdateReading } from '../hooks/useReadings';
import type { Reading, ReadingSlot } from '../types';
import { useToast } from './Toast';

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

  // Real DB check for the chosen date so users see which moments are already logged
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

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isSubmitting, onClose]);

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

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="reading-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-forest/35 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reading-modal-title"
          onClick={() => !isSubmitting && onClose()}
        >
          <motion.div
            key="reading-modal-card"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="sweety-card w-full max-w-md rounded-b-none p-6 sm:rounded-b-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-coral uppercase">
                  {mode === 'edit' ? 'Update Entry' : 'New Entry'}
                </p>
                <h2
                  id="reading-modal-title"
                  className="font-display mt-1 text-2xl font-medium text-ink"
                >
                  {mode === 'edit' ? 'Edit reading' : 'Record a reading'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-sand hover:text-ink disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
              {errors.root?.message && (
                <div
                  role="alert"
                  className="rounded-xl border border-coral-line bg-coral-soft px-4 py-3 text-sm text-ink"
                >
                  {errors.root.message}
                </div>
              )}

              <div>
                <label htmlFor="reading-date" className="block text-sm font-medium text-ink">
                  Date
                </label>
                <input
                  id="reading-date"
                  type="date"
                  max={today}
                  {...register('date')}
                  className={`mt-1.5 w-full rounded-xl border bg-ivory/60 px-3.5 py-2.5 text-sm text-ink tabular-nums transition-colors focus:bg-paper ${
                    errors.date ? 'border-coral' : 'border-line hover:border-line-strong'
                  }`}
                />
                {errors.date && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-coral">
                    {errors.date.message}
                  </p>
                )}
              </div>

              {/* Hidden native select kept synced for accessibility/label queries & RHF */}
              <div>
                <label htmlFor="reading-slot" className="block text-sm font-medium text-ink">
                  Time slot
                </label>
                <select
                  id="reading-slot"
                  {...register('slot')}
                  className="sr-only"
                  tabIndex={-1}
                >
                  {SLOT_LIST.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <div className="mt-1.5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Choose time slot">
                  {SLOT_LIST.map((s) => {
                    const Icon = SLOT_ICONS[s.key];
                    const selected = watchedSlot === s.key;
                    const alreadyLogged = takenSlots.has(s.key);
                    return (
                      <motion.button
                        key={s.key}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setValue('slot', s.key, { shouldValidate: true })}
                        className={`flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          selected
                            ? 'border-forest bg-forest text-ivory'
                            : 'border-line bg-ivory/65 text-ink hover:border-line-strong hover:bg-paper'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <Icon className={`h-3.5 w-3.5 ${selected ? 'text-[#E6A391]' : 'text-ink-muted'}`} />
                          {alreadyLogged && (
                            <span
                              className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                                selected
                                  ? 'bg-ivory/15 text-[#DCE7DF]'
                                  : 'bg-sage text-sage-ink'
                              }`}
                            >
                              <Check className="h-2.5 w-2.5" />
                              Saved
                            </span>
                          )}
                        </div>
                        <span className="mt-1.5 text-xs font-semibold leading-tight">
                          {s.shortLabel}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
                {errors.slot && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-coral">
                    {errors.slot.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reading-value" className="block text-sm font-medium text-ink">
                  Glucose value (mg/dl)
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="reading-value"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    autoFocus
                    placeholder="e.g. 118"
                    {...register('value')}
                    className={`w-full rounded-xl border bg-ivory/60 py-2.5 pr-16 pl-3.5 font-display text-xl font-medium text-ink tabular-nums transition-colors focus:bg-paper ${
                      errors.value ? 'border-coral' : 'border-line hover:border-line-strong'
                    }`}
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-medium text-ink-muted">
                    mg/dl
                  </span>
                </div>
                {errors.value ? (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-coral">
                    {errors.value.message}
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Whole number between 40 and 600 mg/dl.
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2.5 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-sand disabled:opacity-50"
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  disabled={isSubmitting}
                  className="rounded-xl bg-forest px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-forest-hover disabled:opacity-60"
                >
                  {isSubmitting
                    ? 'Saving…'
                    : mode === 'edit'
                      ? 'Save changes'
                      : 'Save reading'}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
