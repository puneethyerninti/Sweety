import bcrypt from 'bcrypt';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { closePool, pool } from '../config/database.js';
import { env } from '../config/env.js';
import type { ReadingSlot } from '../types/index.js';
import { formatYMD, getPreviousMonthRange, getTodayInTimezone } from '../utils/dates.js';

function shiftDate(ymd: string, deltaDays: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return formatYMD(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

/**
 * Deterministic pseudo-random helper so repeated seeds produce consistent sample readings.
 */
function seededOffset(seed: number, spread: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  const frac = x - Math.floor(x);
  return Math.round((frac - 0.5) * 2 * spread);
}

async function seed() {
  const name = process.env.SEED_USER_NAME || 'Aarav Sharma';
  const email = (process.env.SEED_USER_EMAIL || 'demo@sweety.journal').trim().toLowerCase();
  const password = process.env.SEED_USER_PASSWORD || 'SweetyDemo123!';

  const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);

  const userRes = await pool.query<{ id: string }>(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [name, email, passwordHash],
  );
  const userId = userRes.rows[0].id;

  const today = getTodayInTimezone();
  const prevMonth = getPreviousMonthRange(today);

  const slots: Array<{ slot: ReadingSlot; base: number; spread: number }> = [
    { slot: 'morning', base: 94, spread: 14 },
    { slot: 'after_breakfast', base: 132, spread: 22 },
    { slot: 'after_lunch', base: 138, spread: 24 },
    { slot: 'after_dinner', base: 124, spread: 20 },
  ];

  let insertedCount = 0;

  // Seed previous month (majority of days) + current month through today
  // Leave today with 2 of 4 moments recorded so the Four Moments experience shines immediately!
  const startDate = prevMonth.startDate;
  let cursor = startDate;
  let dayIdx = 0;

  while (cursor <= today) {
    dayIdx += 1;

    if (cursor === today) {
      const todayReadings: Array<{ slot: ReadingSlot; value: number }> = [
        { slot: 'morning', value: 92 },
        { slot: 'after_breakfast', value: 128 },
      ];
      for (const item of todayReadings) {
        const res = await pool.query(
          `INSERT INTO readings (user_id, reading_date, slot, value)
           VALUES ($1, $2::date, $3, $4)
           ON CONFLICT (user_id, reading_date, slot) DO NOTHING`,
          [userId, cursor, item.slot, item.value],
        );
        insertedCount += res.rowCount ?? 0;
      }
      break;
    }

    // Skip occasional reading or day gently for realistic journal entries
    for (let s = 0; s < slots.length; s += 1) {
      if ((dayIdx + s) % 9 === 0) continue; // occasional missed moment
      if (dayIdx % 11 === 0 && s > 1) continue;

      const cfg = slots[s];
      const rawValue = cfg.base + seededOffset(dayIdx * 7 + s * 3, cfg.spread);
      const value = Math.max(70, Math.min(220, rawValue));

      const res = await pool.query(
        `INSERT INTO readings (user_id, reading_date, slot, value)
         VALUES ($1, $2::date, $3, $4)
         ON CONFLICT (user_id, reading_date, slot) DO NOTHING`,
        [userId, cursor, cfg.slot, value],
      );
      insertedCount += res.rowCount ?? 0;
    }

    cursor = shiftDate(cursor, 1);
  }

  console.log(
    `Seed complete for ${email} (${name}). Inserted ${insertedCount} new sample readings (${startDate} to ${today}).`,
  );
  console.log(`Demo login -> email: ${email} | password: ${password}`);
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  seed()
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}
