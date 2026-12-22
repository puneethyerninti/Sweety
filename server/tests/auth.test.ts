import bcrypt from 'bcrypt';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closePool, pool } from '../src/config/database.js';
import { app, initTestDb, resetTestDb } from './helpers.js';

beforeAll(async () => {
  await initTestDb();
});

beforeEach(async () => {
  await resetTestDb();
});

afterAll(async () => {
  await closePool();
});

describe('Authentication API', () => {
  it('registers a new user, hashes password with bcrypt, and sets an HttpOnly cookie', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Priya Nair',
      email: 'Priya@Example.com',
      password: 'StrongPassword123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      name: 'Priya Nair',
      email: 'priya@example.com',
    });
    expect(res.body.user.password_hash).toBeUndefined();
    expect(res.body.user.passwordHash).toBeUndefined();

    const setCookie = res.headers['set-cookie'];
    expect(setCookie).toBeDefined();
    expect(String(setCookie)).toContain('HttpOnly');

    // Verify bcrypt hash in DB (never plaintext)
    const dbRow = await pool.query<{ password_hash: string }>(
      'SELECT password_hash FROM users WHERE email = $1',
      ['priya@example.com'],
    );
    expect(dbRow.rows[0].password_hash).not.toBe('StrongPassword123!');
    expect(dbRow.rows[0].password_hash.startsWith('$2')).toBe(true);
    const matches = await bcrypt.compare('StrongPassword123!', dbRow.rows[0].password_hash);
    expect(matches).toBe(true);
  });

  it('rejects duplicate email registration (case-insensitive)', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Priya',
      email: 'priya@example.com',
      password: 'StrongPassword123!',
    });

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Priya Duplicate',
      email: 'PRIYA@example.com',
      password: 'AnotherPassword123!',
    });

    expect(dup.status).toBe(409);
    expect(dup.body.error.message).toMatch(/email already exists/i);
  });

  it('logs in valid users, supports /me, rejects wrong passwords, and clears cookie on logout', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Rohan Mehta',
      email: 'rohan@example.com',
      password: 'Password123!',
    });

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'rohan@example.com',
      password: 'WrongPassword!',
    });
    expect(badLogin.status).toBe(401);

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/auth/login').send({
      email: 'rohan@example.com',
      password: 'Password123!',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.email).toBe('rohan@example.com');

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.name).toBe('Rohan Mehta');

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await agent.get('/api/auth/me');
    expect(meAfterLogout.status).toBe(401);
  });

  it('rejects unauthorized requests to protected endpoints', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await request(app).get('/api/readings')).status).toBe(401);
    expect(
      (
        await request(app).post('/api/readings').send({
          date: '2026-10-15',
          slot: 'morning',
          value: 98,
        })
      ).status,
    ).toBe(401);
    expect((await request(app).get('/api/reports?date=2026-10-15')).status).toBe(401);
  });
});
