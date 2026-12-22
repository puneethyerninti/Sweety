import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Please enter your name.' })
    .trim()
    .min(1, 'Please enter your name.')
    .max(120, 'Name must be 120 characters or fewer.'),
  email: z
    .string({ required_error: 'Please enter your email address.' })
    .trim()
    .min(1, 'Please enter your email address.')
    .email('Please enter a valid email address.')
    .max(255, 'Email must be 255 characters or fewer.')
    .transform((v) => v.toLowerCase()),
  password: z
    .string({ required_error: 'Please enter a password.' })
    .min(8, 'Password must be at least 8 characters long.')
    .max(128, 'Password must be 128 characters or fewer.'),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Please enter your email address.' })
    .trim()
    .min(1, 'Please enter your email address.')
    .email('Please enter a valid email address.')
    .transform((v) => v.toLowerCase()),
  password: z
    .string({ required_error: 'Please enter your password.' })
    .min(1, 'Please enter your password.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
