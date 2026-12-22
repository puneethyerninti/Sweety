import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closePool } from '../src/config/database.js';
import { initTestDb, registerAndLoginAgent, resetTestDb } from './helpers.js';

beforeAll(async () => {
  await initTestDb();
});

beforeEach(async () => {
  await resetTestDb();
});

afterAll(async () => {
  await closePool();
});

describe('Reports API', () => {
  it('calculates Daily, Month-to-date, and Previous Month reports accurately with 1-decimal rounding', async () => {
    const { agent } = await registerAndLoginAgent({
      name: 'Report User',
      email: 'reports@example.com',
      password: 'Password123!',
    });

    // Previous month: September 2026 (1-30 Sep)
    await agent.post('/api/readings').send({ date: '2026-09-01', slot: 'morning', value: 90 });
    await agent.post('/api/readings').send({ date: '2026-09-30', slot: 'after_dinner', value: 130 });
    // August 2026 should NOT appear in September monthly report
    await agent.post('/api/readings').send({ date: '2026-08-31', slot: 'morning', value: 250 });

    // Current month MTD: 1-15 Oct 2026
    await agent.post('/api/readings').send({ date: '2026-10-01', slot: 'morning', value: 95 });
    // Selected day: 15 Oct 2026 (avg of 100, 121, 131 = 352 / 3 = 117.333... -> 117.3)
    await agent.post('/api/readings').send({ date: '2026-10-15', slot: 'morning', value: 100 });
    await agent.post('/api/readings').send({ date: '2026-10-15', slot: 'after_lunch', value: 121 });
    await agent.post('/api/readings').send({ date: '2026-10-15', slot: 'after_dinner', value: 131 });
    // After selected date: 16 Oct 2026 should NOT be included in MTD for 15 Oct
    await agent.post('/api/readings').send({ date: '2026-10-16', slot: 'morning', value: 300 });

    const res = await agent.get('/api/reports?date=2026-10-15');
    expect(res.status).toBe(200);

    expect(res.body.daily).toMatchObject({
      date: '2026-10-15',
      count: 3,
      highest: 131,
      lowest: 100,
      average: 117.3,
    });
    expect(res.body.daily.readings.map((r: { slot: string }) => r.slot)).toEqual([
      'morning',
      'after_lunch',
      'after_dinner',
    ]);

    // MTD: 95, 100, 121, 131 -> sum 447 / 4 = 111.75 -> ROUND = 111.8
    expect(res.body.monthToDate).toMatchObject({
      startDate: '2026-10-01',
      endDate: '2026-10-15',
      count: 4,
      highest: 131,
      lowest: 95,
      average: 111.8,
    });

    // Previous month (Sep 2026): 90, 130 -> avg 110
    expect(res.body.monthly).toMatchObject({
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      label: 'September 2026',
      count: 2,
      highest: 130,
      lowest: 90,
      average: 110,
    });

    // MTD slot breakdown: morning (95, 100 -> 97.5), after_breakfast (0), after_lunch (121), after_dinner (131)
    expect(res.body.slotBreakdown).toEqual([
      { slot: 'morning', count: 2, lowest: 95, highest: 100, average: 97.5 },
      { slot: 'after_breakfast', count: 0, lowest: null, highest: null, average: null },
      { slot: 'after_lunch', count: 1, lowest: 121, highest: 121, average: 121 },
      { slot: 'after_dinner', count: 1, lowest: 131, highest: 131, average: 131 },
    ]);
  });

  it('returns null (never 0) for averages, highest, and lowest on empty reports', async () => {
    const { agent } = await registerAndLoginAgent({
      name: 'Empty User',
      email: 'empty@example.com',
      password: 'Password123!',
    });

    const res = await agent.get('/api/reports?date=2026-10-15');
    expect(res.status).toBe(200);
    expect(res.body.daily).toMatchObject({
      count: 0,
      highest: null,
      lowest: null,
      average: null,
      readings: [],
    });
    expect(res.body.monthToDate).toMatchObject({
      count: 0,
      highest: null,
      lowest: null,
      average: null,
    });
    expect(res.body.monthly).toMatchObject({
      count: 0,
      highest: null,
      lowest: null,
      average: null,
    });
  });

  it('handles January-to-December transitions and leap year February accurately', async () => {
    const { agent } = await registerAndLoginAgent({
      name: 'Boundary User',
      email: 'boundary@example.com',
      password: 'Password123!',
    });

    // Dec 2025 readings
    await agent.post('/api/readings').send({ date: '2025-12-31', slot: 'morning', value: 110 });
    const janRes = await agent.get('/api/reports?date=2026-01-10');
    expect(janRes.status).toBe(200);
    expect(janRes.body.monthly).toMatchObject({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
      label: 'December 2025',
      count: 1,
      average: 110,
    });

    // Leap year Feb 2024 reading on Feb 29
    await agent.post('/api/readings').send({ date: '2024-02-29', slot: 'after_lunch', value: 140 });
    const marLeapRes = await agent.get('/api/reports?date=2024-03-04');
    expect(marLeapRes.status).toBe(200);
    expect(marLeapRes.body.monthly).toMatchObject({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
      label: 'February 2024',
      count: 1,
      average: 140,
    });
  });
});
