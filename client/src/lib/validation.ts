import { z } from 'zod';
import { SLOTS } from '../types';
import { getTodayYMD, isValidYMD } from './dates';

export const MISSING_VALUE_MSG = 'Please enter a glucose value.';
export const INVALID_VALUE_MSG = 'Value must be between 40 and 600 mg/dl.';
export const FUTURE_DATE_MSG = 'Date cannot be in the future.';

export const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address.')
    .email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
});

export const registerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Please enter your name.')
    .max(120, 'Name must be 120 characters or fewer.'),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address.')
    .email('Please enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(128, 'Password must be 128 characters or fewer.'),
});

export const readingFormSchema = z.object({
  date: z
    .string()
    .trim()
    .min(1, 'Please select a date.')
    .refine(isValidYMD, { message: 'Please enter a valid date.' })
    .refine((d) => d <= getTodayYMD(), { message: FUTURE_DATE_MSG }),
  slot: z.enum(SLOTS, {
    errorMap: () => ({ message: 'Please select a time slot.' }),
  }),
  value: z
    .string()
    .trim()
    .superRefine((val, ctx) => {
      if (val === '') {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: MISSING_VALUE_MSG });
        return;
      }
      if (!/^-?\d+$/.test(val)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: INVALID_VALUE_MSG });
        return;
      }
      const num = Number(val);
      if (!Number.isInteger(num) || num < 40 || num > 600) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: INVALID_VALUE_MSG });
      }
    }),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type RegisterFormValues = z.infer<typeof registerFormSchema>;
export type ReadingFormValues = z.infer<typeof readingFormSchema>;
