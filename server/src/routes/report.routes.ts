import { Router } from 'express';
import { getReports } from '../controllers/report.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validate.js';
import { reportQuerySchema } from '../validation/report.schema.js';

const router = Router();

router.use(requireAuth);
router.get('/', validateQuery(reportQuerySchema), getReports);

export default router;
