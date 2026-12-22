import { Router } from 'express';
import { env } from '../config/env.js';
import { getTodayInTimezone } from '../utils/dates.js';
import authRoutes from './auth.routes.js';
import readingRoutes from './reading.routes.js';
import reportRoutes from './report.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'sweety-api',
    timezone: env.APP_TIMEZONE,
    today: getTodayInTimezone(),
  });
});

router.use('/auth', authRoutes);
router.use('/readings', readingRoutes);
router.use('/reports', reportRoutes);

export default router;
