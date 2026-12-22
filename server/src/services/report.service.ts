import { pool } from '../config/database.js';
import { env } from '../config/env.js';
import {
  SLOTS,
  type AggregateStats,
  type DailyTrendPoint,
  type ReadingSlot,
  type ReportsResponse,
  type SlotBreakdownItem,
} from '../types/index.js';
import { getMonthToDateRange, getPreviousMonthRange } from '../utils/dates.js';
import { toReadingDTO } from './reading.service.js';

interface AggregateRow {
  count: number;
  highest: number | null;
  lowest: number | null;
  average: number | null;
}

interface SlotAggregateRow extends AggregateRow {
  slot: ReadingSlot;
}

interface ReadingRow {
  id: string;
  user_id: string;
  reading_date: string;
  slot: ReadingSlot;
  value: number;
  created_at: Date | string;
  updated_at: Date | string;
}

interface TrendRow {
  date: string;
  average: number;
  count: number;
}

async function queryAggregateStats(
  userId: string,
  startDate: string,
  endDate: string,
): Promise<AggregateStats> {
  const result = await pool.query<AggregateRow>(
    `SELECT
       COUNT(*)::int AS count,
       MAX(value)::int AS highest,
       MIN(value)::int AS lowest,
       ROUND(AVG(value)::numeric, 1)::float AS average
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2::date
       AND reading_date <= $3::date`,
    [userId, startDate, endDate],
  );

  const row = result.rows[0];
  if (!row || row.count === 0) {
    return {
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    };
  }

  return {
    highest: row.highest,
    lowest: row.lowest,
    average: row.average,
    count: row.count,
  };
}

export async function generateReports(
  userId: string,
  selectedDate: string,
): Promise<ReportsResponse> {
  const mtdRange = getMonthToDateRange(selectedDate);
  const prevMonthRange = getPreviousMonthRange(selectedDate);

  const [dailyStats, dailyReadingsResult, mtdStats, monthlyStats, trendResult, slotBreakdownResult] =
    await Promise.all([
      queryAggregateStats(userId, selectedDate, selectedDate),
      pool.query<ReadingRow>(
        `SELECT id, user_id, reading_date, slot, value, created_at, updated_at
         FROM readings
         WHERE user_id = $1 AND reading_date = $2::date
         ORDER BY
           CASE slot
             WHEN 'morning' THEN 1
             WHEN 'after_breakfast' THEN 2
             WHEN 'after_lunch' THEN 3
             WHEN 'after_dinner' THEN 4
           END ASC`,
        [userId, selectedDate],
      ),
      queryAggregateStats(userId, mtdRange.startDate, mtdRange.endDate),
      queryAggregateStats(userId, prevMonthRange.startDate, prevMonthRange.endDate),
      pool.query<TrendRow>(
        `SELECT
           reading_date AS date,
           ROUND(AVG(value)::numeric, 1)::float AS average,
           COUNT(*)::int AS count
         FROM readings
         WHERE user_id = $1
           AND reading_date >= ($2::date - INTERVAL '13 days')::date
           AND reading_date <= $2::date
         GROUP BY reading_date
         ORDER BY reading_date ASC`,
        [userId, selectedDate],
      ),
      pool.query<SlotAggregateRow>(
        `SELECT
           slot,
           COUNT(*)::int AS count,
           MAX(value)::int AS highest,
           MIN(value)::int AS lowest,
           ROUND(AVG(value)::numeric, 1)::float AS average
         FROM readings
         WHERE user_id = $1
           AND reading_date >= $2::date
           AND reading_date <= $3::date
         GROUP BY slot`,
        [userId, mtdRange.startDate, mtdRange.endDate],
      ),
    ]);

  const bySlot = new Map<ReadingSlot, SlotAggregateRow>();
  for (const row of slotBreakdownResult.rows) {
    bySlot.set(row.slot, row);
  }

  const slotBreakdown: SlotBreakdownItem[] = SLOTS.map((slot) => {
    const row = bySlot.get(slot);
    if (!row || row.count === 0) {
      return { slot, highest: null, lowest: null, average: null, count: 0 };
    }
    return {
      slot,
      highest: row.highest,
      lowest: row.lowest,
      average: row.average,
      count: row.count,
    };
  });

  const trend: DailyTrendPoint[] = trendResult.rows.map((r) => ({
    date: r.date,
    average: Number(r.average),
    count: Number(r.count),
  }));

  return {
    selectedDate,
    timezone: env.APP_TIMEZONE,
    daily: {
      date: selectedDate,
      ...dailyStats,
      readings: dailyReadingsResult.rows.map(toReadingDTO),
    },
    monthToDate: {
      startDate: mtdRange.startDate,
      endDate: mtdRange.endDate,
      label: mtdRange.label,
      ...mtdStats,
    },
    monthly: {
      startDate: prevMonthRange.startDate,
      endDate: prevMonthRange.endDate,
      label: prevMonthRange.label,
      ...monthlyStats,
    },
    trend,
    slotBreakdown,
  };
}
