import request from 'supertest';
import { createApp } from '../src/app.js';
import { pool } from '../src/config/database.js';
import { runMigrations } from '../src/db/migrate.js';

export const app = createApp();

export async function initTestDb(): Promise<void> {
  await runMigrations();
}

export async function resetTestDb(): Promise<void> {
  await pool.query('TRUNCATE TABLE readings, users RESTART IDENTITY CASCADE');
}

export async function registerAndLoginAgent(user: {
  name: string;
  email: string;
  password: string;
}) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/register').send(user);
  return { agent, res };
}
