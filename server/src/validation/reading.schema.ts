import { z } from 'zod';
import { SLOTS } from '../types/index.js';
import { isFutureDate, isValidCalendarDate } from '../utils/dates.js';

export const MISSING_VALUE_MSG = 'Please enter a glucose value.';
export const INVALID_VALUE_MSG = 'Value must be between 40 and 600 mg/dl.';
export const FUTURE_DATE_MSG = 'Date cannot be in the future.';
export const INVALID_DATE_MSG = 'Please enter a valid date (YYYY-MM-DD).';
export const INVALID_SLOT_MSG = 'Please select a valid time slot.';

const calendarDateSchema = z
  .string({ required_error: 'Please select a date.' })
  .trim()
  .refine(isValidCalendarDate, { message: INVALID_DATE_MSG })
  .refine((d) => !isFutureDate(d), { message: FUTURE_DATE_MSG });

const glucoseValueSchema = z.preprocess(
  (raw) => {
    if (raw === undefined || raw === null) return undefined;
    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (trimmed === '') return undefined;
      if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return Number.NaN;
      return Number(trimmed);
    }
    return raw;
  },
  z
    .number({
      required_error: MISSING_VALUE_MSG,
      invalid_type_error: INVALID_VALUE_MSG,
    })
    .refine((val) => Number.isFinite(val), { message: INVALID_VALUE_MSG })
    .refine((val) => Number.isInteger(val), { message: INVALID_VALUE_MSG })
    .refine((val) => val >= 40 && val <= 600, { message: INVALID_VALUE_MSG }),
);

export const slotSchema = z.enum(SLOTS, {
  errorMap: () => ({ message: INVALID_SLOT_MSG }),
});

export const createReadingSchema = z.object({
  date: calendarDateSchema,
  slot: slotSchema,
  value: glucoseValueSchema,
});

export const updateReadingSchema = z
  .object({
    date: calendarDateSchema.optional(),
    slot: slotSchema.optional(),
    value: glucoseValueSchema.optional(),
  })
  .refine(
    (data) =>
      data.date !== undefined ||
      data.slot !== undefined ||
      data.value !== undefined,
    { message: 'Provide at least one field to update.' },
  );

export const readingIdParamSchema = z.object({
  id: z.string().uuid('Invalid reading ID.'),
});

export const readingsQuerySchema = z.object({
  date: z
    .string()
    .trim()
    .refine(isValidCalendarDate, { message: INVALID_DATE_MSG })
    .optional(),
  from: z
    .string()
    .trim()
    .refine(isValidCalendarDate, { message: INVALID_DATE_MSG })
    .optional(),
  to: z
    .string()
    .trim()
    .refine(isValidCalendarDate, { message: INVALID_DATE_MSG })
    .optional(),
  slot: slotSchema.optional(),
  page: z.coerce
    .number()
    .int()
    .min(1, 'Page must be at least 1.')
    .optional(),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be at least 1.')
    .max(100, 'Limit must be 100 or fewer.')
    .optional(),
});

export type CreateReadingInput = z.infer<typeof createReadingSchema>;
export type UpdateReadingInput = z.infer<typeof updateReadingSchema>;
export type ReadingsQuery = z.infer<typeof readingsQuerySchema>;
