import { Router } from 'express';
import {
  getReadings,
  patchReading,
  postReading,
  removeReading,
} from '../controllers/reading.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import {
  createReadingSchema,
  readingIdParamSchema,
  readingsQuerySchema,
  updateReadingSchema,
} from '../validation/reading.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', validateQuery(readingsQuerySchema), getReadings);
router.post('/', validateBody(createReadingSchema), postReading);
router.patch(
  '/:id',
  validateParams(readingIdParamSchema),
  validateBody(updateReadingSchema),
  patchReading,
);
router.delete('/:id', validateParams(readingIdParamSchema), removeReading);

export default router;
