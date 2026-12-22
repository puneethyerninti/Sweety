import { createApp } from './app.js';
import { closePool, pool } from './config/database.js';
import { env } from './config/env.js';

async function start() {
  // Verify DB connectivity before accepting traffic
  await pool.query('SELECT 1');

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(
      `Sweety API listening on http://localhost:${env.PORT} (env: ${env.NODE_ENV}, tz: ${env.APP_TIMEZONE})`,
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`\nReceived ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

start().catch((err) => {
  console.error('Failed to start Sweety API:', err);
  process.exit(1);
});
