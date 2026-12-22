import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load root .env if present (do not override explicit process.env vars)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_ORIGIN: z.string().min(1).default('http://localhost:5173'),
  APP_TIMEZONE: z.string().min(1).default('Asia/Kolkata'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  TEST_DATABASE_URL: z.string().optional(),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  COOKIE_NAME: z.string().min(1).default('sweety_token'),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(14).default(12),
});

function loadEnv() {
  const isTest = process.env.NODE_ENV === 'test';
  const raw = {
    ...process.env,
    DATABASE_URL: isTest
      ? process.env.TEST_DATABASE_URL || process.env.DATABASE_URL
      : process.env.DATABASE_URL,
    BCRYPT_ROUNDS: isTest ? process.env.BCRYPT_ROUNDS || '4' : process.env.BCRYPT_ROUNDS,
  };

  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  // Validate timezone string is recognized by Intl
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: parsed.data.APP_TIMEZONE });
  } catch {
    throw new Error(`Invalid APP_TIMEZONE: ${parsed.data.APP_TIMEZONE}`);
  }

  return parsed.data;
}

export const env = loadEnv();
