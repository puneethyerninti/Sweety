import { pool } from '../config/database.js';
import {
  duplicateSlotMessage,
  SLOT_ORDER,
  type ReadingDTO,
  type ReadingSlot,
} from '../types/index.js';
import { AppError, isPgError } from '../utils/errors.js';
import {
  INVALID_VALUE_MSG,
  type CreateReadingInput,
  type ReadingsQuery,
  type UpdateReadingInput,
} from '../validation/reading.schema.js';

interface ReadingRow {
  id: string;
  user_id: string;
  reading_date: string;
  slot: ReadingSlot;
  value: number;
  created_at: Date | string;
  updated_at: Date | string;
}

export function toReadingDTO(row: ReadingRow): ReadingDTO {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.reading_date,
    slot: row.slot,
    value: Number(row.value),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export function sortReadingsBySlot(readings: ReadingDTO[]): ReadingDTO[] {
  return [...readings].sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]);
}

function handleReadingPgError(err: unknown, slot: ReadingSlot): never {
  if (isPgError(err)) {
    if (err.code === '23505') {
      const msg = duplicateSlotMessage(slot);
      throw new AppError(409, msg, 'DUPLICATE_SLOT', { slot: msg });
    }
    if (err.code === '23514') {
      if (err.constraint === 'readings_value_range') {
        throw new AppError(400, INVALID_VALUE_MSG, 'VALIDATION_ERROR', {
          value: INVALID_VALUE_MSG,
        });
      }
      if (err.constraint === 'readings_valid_slot') {
        throw new AppError(400, 'Please select a valid time slot.', 'VALIDATION_ERROR', {
          slot: 'Please select a valid time slot.',
        });
      }
    }
  }
  throw err;
}

export interface PaginatedReadingsResult {
  readings: ReadingDTO[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function listReadings(
  userId: string,
  query: ReadingsQuery,
): Promise<PaginatedReadingsResult> {
  const conditions: string[] = ['user_id = $1'];
  const params: unknown[] = [userId];

  if (query.date) {
    params.push(query.date);
    conditions.push(`reading_date = $${params.length}::date`);
  }
  if (query.from) {
    params.push(query.from);
    conditions.push(`reading_date >= $${params.length}::date`);
  }
  if (query.to) {
    params.push(query.to);
    conditions.push(`reading_date <= $${params.length}::date`);
  }
  if (query.slot) {
    params.push(query.slot);
    conditions.push(`slot = $${params.length}`);
  }

  const whereClause = conditions.join(' AND ');
  const orderClause = `
    ORDER BY reading_date DESC,
      CASE slot
        WHEN 'morning' THEN 1
        WHEN 'after_breakfast' THEN 2
        WHEN 'after_lunch' THEN 3
        WHEN 'after_dinner' THEN 4
      END ASC
  `;

  if (query.page !== undefined || query.limit !== undefined) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const offset = (page - 1) * limit;

    const countResult = await pool.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total FROM readings WHERE ${whereClause}`,
      params,
    );
    const total = countResult.rows[0]?.total ?? 0;

    const dataParams = [...params, limit, offset];
    const sql = `
      SELECT id, user_id, reading_date, slot, value, created_at, updated_at
      FROM readings
      WHERE ${whereClause}
      ${orderClause}
      LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}
    `;
    const result = await pool.query<ReadingRow>(sql, dataParams);

    return {
      readings: result.rows.map(toReadingDTO),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  const sql = `
    SELECT id, user_id, reading_date, slot, value, created_at, updated_at
    FROM readings
    WHERE ${whereClause}
    ${orderClause}
  `;

  const result = await pool.query<ReadingRow>(sql, params);
  return { readings: result.rows.map(toReadingDTO) };
}

export async function createReading(
  userId: string,
  input: CreateReadingInput,
): Promise<ReadingDTO> {
  // Defensive check: max 4 readings per day and 1 reading per slot per day
  const existingForDay = await pool.query<{ slot: ReadingSlot }>(
    'SELECT slot FROM readings WHERE user_id = $1 AND reading_date = $2::date',
    [userId, input.date],
  );

  if (existingForDay.rows.length >= 4) {
    throw new AppError(
      409,
      'You can add only 4 readings per day.',
      'DAILY_LIMIT_REACHED',
    );
  }

  if (existingForDay.rows.some((r) => r.slot === input.slot)) {
    const msg = duplicateSlotMessage(input.slot);
    throw new AppError(409, msg, 'DUPLICATE_SLOT', { slot: msg });
  }

  try {
    const result = await pool.query<ReadingRow>(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2::date, $3, $4)
       RETURNING id, user_id, reading_date, slot, value, created_at, updated_at`,
      [userId, input.date, input.slot, input.value],
    );
    return toReadingDTO(result.rows[0]);
  } catch (err) {
    handleReadingPgError(err, input.slot);
  }
}

export async function updateReading(
  userId: string,
  readingId: string,
  input: UpdateReadingInput,
): Promise<ReadingDTO> {
  const existingResult = await pool.query<ReadingRow>(
    `SELECT id, user_id, reading_date, slot, value, created_at, updated_at
     FROM readings
     WHERE id = $1 AND user_id = $2`,
    [readingId, userId],
  );

  const existing = existingResult.rows[0];
  if (!existing) {
    throw new AppError(404, 'Reading not found.', 'NOT_FOUND');
  }

  const nextDate = input.date ?? existing.reading_date;
  const nextSlot = input.slot ?? existing.slot;
  const nextValue = input.value ?? existing.value;

  if (nextDate !== existing.reading_date || nextSlot !== existing.slot) {
    const conflict = await pool.query<{ id: string }>(
      `SELECT id FROM readings
       WHERE user_id = $1
         AND reading_date = $2::date
         AND slot = $3
         AND id <> $4`,
      [userId, nextDate, nextSlot, readingId],
    );
    if (conflict.rowCount && conflict.rowCount > 0) {
      const msg = duplicateSlotMessage(nextSlot);
      throw new AppError(409, msg, 'DUPLICATE_SLOT', { slot: msg });
    }
  }

  try {
    const result = await pool.query<ReadingRow>(
      `UPDATE readings
       SET reading_date = $1::date,
           slot = $2,
           value = $3
       WHERE id = $4 AND user_id = $5
       RETURNING id, user_id, reading_date, slot, value, created_at, updated_at`,
      [nextDate, nextSlot, nextValue, readingId, userId],
    );
    return toReadingDTO(result.rows[0]);
  } catch (err) {
    handleReadingPgError(err, nextSlot);
  }
}

export async function deleteReading(userId: string, readingId: string): Promise<void> {
  const result = await pool.query(
    'DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id',
    [readingId, userId],
  );
  if (!result.rowCount || result.rowCount === 0) {
    throw new AppError(404, 'Reading not found.', 'NOT_FOUND');
  }
}
