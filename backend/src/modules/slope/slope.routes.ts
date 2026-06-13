import { Router } from 'express';
import {
  createSlope,
  updateSlope,
  getSlope,
  getSlopeByCode,
  listSlopes,
  updateCondition,
  setWarning,
  closeSlope,
  openSlope,
  getStats,
} from './slope.controller';
import { authenticate, authorize, validateRequest } from '@shared';
import { createSlopeSchema, updateSlopeSchema, listSlopesSchema } from './schemas';

const router = Router();

router.get('/', validateRequest(listSlopesSchema, 'query'), listSlopes);

router.get('/stats', getStats);

router.get('/code/:code', getSlopeByCode);

router.get('/:id', getSlope);

router.post(
  '/',
  authenticate,
  authorize('admin', 'super_admin'),
  validateRequest(createSlopeSchema),
  createSlope
);

router.put(
  '/:id',
  authenticate,
  authorize('admin', 'super_admin'),
  validateRequest(updateSlopeSchema),
  updateSlope
);

router.patch(
  '/:id/condition',
  authenticate,
  authorize('admin', 'super_admin'),
  updateCondition
);

router.post(
  '/:id/warning',
  authenticate,
  authorize('admin', 'super_admin'),
  setWarning
);

router.post(
  '/:id/close',
  authenticate,
  authorize('admin', 'super_admin'),
  closeSlope
);

router.post(
  '/:id/open',
  authenticate,
  authorize('admin', 'super_admin'),
  openSlope
);

export default router;
