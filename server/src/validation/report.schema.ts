import { z } from 'zod';
import { getTodayInTimezone, isValidCalendarDate } from '../utils/dates.js';
import { INVALID_DATE_MSG } from './reading.schema.js';

export const reportQuerySchema = z.object({
  date: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : getTodayInTimezone()))
    .refine(isValidCalendarDate, { message: INVALID_DATE_MSG }),
});
