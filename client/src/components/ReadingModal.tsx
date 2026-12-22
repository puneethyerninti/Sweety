import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { ApiError } from '../lib/api';
import { SLOT_LIST } from '../lib/constants';
import { getTodayYMD } from '../lib/dates';
import { readingFormSchema, type ReadingFormValues } from '../lib/validation';
import { useCreateReading, useUpdateReading } from '../hooks/useReadings';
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

  if (!open) return null;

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
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-forest/30 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-modal-title"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="sweety-card animate-fade-in w-full max-w-md rounded-b-none p-6 sm:rounded-b-2xl"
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

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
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

          <div>
            <label htmlFor="reading-slot" className="block text-sm font-medium text-ink">
              Time slot
            </label>
            <select
              id="reading-slot"
              {...register('slot')}
              className={`mt-1.5 w-full rounded-xl border bg-ivory/60 px-3.5 py-2.5 text-sm text-ink transition-colors focus:bg-paper ${
                errors.slot ? 'border-coral' : 'border-line hover:border-line-strong'
              }`}
            >
              {SLOT_LIST.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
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
                className={`w-full rounded-xl border bg-ivory/60 py-2.5 pr-16 pl-3.5 text-base font-medium text-ink tabular-nums transition-colors focus:bg-paper ${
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
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-forest px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-forest-hover disabled:opacity-60"
            >
              {isSubmitting
                ? 'Saving…'
                : mode === 'edit'
                  ? 'Save changes'
                  : 'Save reading'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
