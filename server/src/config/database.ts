import pg from 'pg';
import { env } from './env.js';

const { Pool, types } = pg;

// Keep PostgreSQL DATE (OID 1082) as literal 'YYYY-MM-DD' strings
// to avoid accidental timezone / UTC conversion shifts.
const DATE_OID = 1082;
types.setTypeParser(DATE_OID, (value: string) => value);

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: env.NODE_ENV === 'test' ? 5 : 15,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

export async function closePool(): Promise<void> {
  await pool.end();
}
