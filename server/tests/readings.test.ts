import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closePool, pool } from '../src/config/database.js';
import { formatYMD, getTodayInTimezone } from '../src/utils/dates.js';
import { initTestDb, registerAndLoginAgent, resetTestDb } from './helpers.js';

function shiftDate(ymd: string, deltaDays: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return formatYMD(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

beforeAll(async () => {
  await initTestDb();
});

beforeEach(async () => {
  await resetTestDb();
});

afterAll(async () => {
  await closePool();
});

describe('Readings API & Validation', () => {
  it('creates, lists, updates, and deletes readings while preserving exact YYYY-MM-DD dates', async () => {
    const { agent } = await registerAndLoginAgent({
      name: 'Meera',
      email: 'meera@example.com',
      password: 'Password123!',
    });

    const createRes = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'morning',
      value: 96,
    });
    expect(createRes.status).toBe(201);
    expect(createRes.body.reading.date).toBe('2026-10-15');
    expect(createRes.body.reading.value).toBe(96);

    const readingId = createRes.body.reading.id;

    const listRes = await agent.get('/api/readings?date=2026-10-15');
    expect(listRes.status).toBe(200);
    expect(listRes.body.readings).toHaveLength(1);
    expect(listRes.body.readings[0].date).toBe('2026-10-15');

    const patchRes = await agent.patch(`/api/readings/${readingId}`).send({
      value: 102,
      slot: 'after_breakfast',
    });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.reading.value).toBe(102);
    expect(patchRes.body.reading.slot).toBe('after_breakfast');

    const deleteRes = await agent.delete(`/api/readings/${readingId}`);
    expect(deleteRes.status).toBe(200);

    const afterDelete = await agent.get('/api/readings?date=2026-10-15');
    expect(afterDelete.body.readings).toHaveLength(0);
  });

  it('enforces missing, out-of-range, and decimal validation rules with exact messages', async () => {
    const { agent } = await registerAndLoginAgent({
      name: 'Dev',
      email: 'dev@example.com',
      password: 'Password123!',
    });

    const missing = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'morning',
    });
    expect(missing.status).toBe(400);
    expect(missing.body.error.message).toBe('Please enter a glucose value.');

    const emptyStr = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'morning',
      value: '',
    });
    expect(emptyStr.status).toBe(400);
    expect(emptyStr.body.error.message).toBe('Please enter a glucose value.');

    const tooLow = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'morning',
      value: 39,
    });
    expect(tooLow.status).toBe(400);
    expect(tooLow.body.error.message).toBe('Value must be between 40 and 600 mg/dl.');

    const tooHigh = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'morning',
      value: 601,
    });
    expect(tooHigh.status).toBe(400);
    expect(tooHigh.body.error.message).toBe('Value must be between 40 and 600 mg/dl.');

    const decimal = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'morning',
      value: 112.5,
    });
    expect(decimal.status).toBe(400);
    expect(decimal.body.error.message).toBe('Value must be between 40 and 600 mg/dl.');

    // Boundary values 40 and 600 succeed
    const minOk = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'morning',
      value: 40,
    });
    expect(minOk.status).toBe(201);

    const maxOk = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'after_dinner',
      value: 600,
    });
    expect(maxOk.status).toBe(201);
  });

  it('rejects duplicate slots on create and edit with exact message and max 4 per day', async () => {
    const { agent } = await registerAndLoginAgent({
      name: 'Kiran',
      email: 'kiran@example.com',
      password: 'Password123!',
    });

    const lunch = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'after_lunch',
      value: 138,
    });
    expect(lunch.status).toBe(201);

    const dup = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'after_lunch',
      value: 145,
    });
    expect(dup.status).toBe(409);
    expect(dup.body.error.message).toBe(
      'You already have an After lunch reading for this date.',
    );

    const morning = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'morning',
      value: 92,
    });
    expect(morning.status).toBe(201);

    // Attempt to edit morning reading into occupied after_lunch slot
    const editConflict = await agent.patch(`/api/readings/${morning.body.reading.id}`).send({
      slot: 'after_lunch',
    });
    expect(editConflict.status).toBe(409);
    expect(editConflict.body.error.message).toBe(
      'You already have an After lunch reading for this date.',
    );

    // Fill remaining two slots -> 4 total allowed
    expect(
      (
        await agent.post('/api/readings').send({
          date: '2026-10-15',
          slot: 'after_breakfast',
          value: 126,
        })
      ).status,
    ).toBe(201);
    expect(
      (
        await agent.post('/api/readings').send({
          date: '2026-10-15',
          slot: 'after_dinner',
          value: 121,
        })
      ).status,
    ).toBe(201);

    // 5th reading on the same day is blocked with exact daily limit error
    const fifth = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'morning',
      value: 105,
    });
    expect(fifth.status).toBe(409);
    expect(fifth.body.error.message).toBe('You can add only 4 readings per day.');
  });

  it('supports optional pagination on GET /api/readings (?page=1&limit=20)', async () => {
    const { agent } = await registerAndLoginAgent({
      name: 'Paged User',
      email: 'paged@example.com',
      password: 'Password123!',
    });

    await agent.post('/api/readings').send({ date: '2026-10-13', slot: 'morning', value: 91 });
    await agent.post('/api/readings').send({ date: '2026-10-14', slot: 'morning', value: 94 });
    await agent.post('/api/readings').send({ date: '2026-10-15', slot: 'morning', value: 97 });

    const page1 = await agent.get('/api/readings?page=1&limit=2');
    expect(page1.status).toBe(200);
    expect(page1.body.readings).toHaveLength(2);
    expect(page1.body.pagination).toEqual({
      page: 1,
      limit: 2,
      total: 3,
      totalPages: 2,
    });

    const page2 = await agent.get('/api/readings?page=2&limit=2');
    expect(page2.status).toBe(200);
    expect(page2.body.readings).toHaveLength(1);
    expect(page2.body.readings[0].date).toBe('2026-10-13');
  });

  it('rejects future dates in Asia/Kolkata', async () => {
    const { agent } = await registerAndLoginAgent({
      name: 'Ananya',
      email: 'ananya@example.com',
      password: 'Password123!',
    });

    const tomorrow = shiftDate(getTodayInTimezone(), 1);
    const res = await agent.post('/api/readings').send({
      date: tomorrow,
      slot: 'morning',
      value: 95,
    });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Date cannot be in the future.');
  });

  it('enforces strict user isolation and ignores frontend-supplied userId', async () => {
    const alice = await registerAndLoginAgent({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123!',
    });
    const bob = await registerAndLoginAgent({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'Password123!',
    });

    const aliceId = alice.res.body.user.id;
    const aliceReading = await alice.agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'morning',
      value: 99,
      userId: bob.res.body.user.id, // Attempted spoofing
    });
    expect(aliceReading.status).toBe(201);
    expect(aliceReading.body.reading.userId).toBe(aliceId);

    // Bob cannot see, edit, or delete Alice's reading
    const bobList = await bob.agent.get('/api/readings');
    expect(bobList.body.readings).toHaveLength(0);

    const bobPatch = await bob.agent
      .patch(`/api/readings/${aliceReading.body.reading.id}`)
      .send({ value: 200 });
    expect(bobPatch.status).toBe(404);

    const bobDelete = await bob.agent.delete(`/api/readings/${aliceReading.body.reading.id}`);
    expect(bobDelete.status).toBe(404);

    // Verify DB still holds Alice's untouched value
    const check = await pool.query<{ value: number }>(
      'SELECT value FROM readings WHERE id = $1',
      [aliceReading.body.reading.id],
    );
    expect(check.rows[0].value).toBe(99);
  });

  it('enforces PostgreSQL check constraints at database level too', async () => {
    const alice = await registerAndLoginAgent({
      name: 'Constraint User',
      email: 'constraint@example.com',
      password: 'Password123!',
    });
    const userId = alice.res.body.user.id;

    await expect(
      pool.query(
        'INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2::date, $3, $4)',
        [userId, '2026-10-15', 'morning', 25],
      ),
    ).rejects.toThrow();

    await expect(
      pool.query(
        'INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2::date, $3, $4)',
        [userId, '2026-10-15', 'midnight_snack', 100],
      ),
    ).rejects.toThrow();
  });

  it('rejects malformed UUID params with 400 and scientific notation values with 400', async () => {
    const { agent } = await registerAndLoginAgent({
      name: 'Edge Case User',
      email: 'edge@example.com',
      password: 'Password123!',
    });

    const badPatch = await agent.patch('/api/readings/not-a-uuid').send({ value: 110 });
    expect(badPatch.status).toBe(400);

    const badDelete = await agent.delete('/api/readings/not-a-uuid');
    expect(badDelete.status).toBe(400);

    const sciNotation = await agent.post('/api/readings').send({
      date: '2026-10-15',
      slot: 'morning',
      value: '1e2',
    });
    expect(sciNotation.status).toBe(400);
    expect(sciNotation.body.error.message).toBe('Value must be between 40 and 600 mg/dl.');
  });
});
