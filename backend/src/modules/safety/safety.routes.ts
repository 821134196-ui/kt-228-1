import { Router } from 'express';
import {
  getSafetyNotice,
  acknowledgeSafety,
  createRescueRecord,
  updateRescueRecord,
  getRescueRecord,
  listRescueRecords,
} from './safety.controller';
import { authenticate, authorize } from '@shared';

const router = Router();

router.get('/notice', getSafetyNotice);
router.post('/acknowledge', authenticate, acknowledgeSafety);

router.get('/rescue', authenticate, authorize('admin', 'super_admin'), listRescueRecords);
router.get('/rescue/:id', authenticate, authorize('admin', 'super_admin'), getRescueRecord);
router.post('/rescue', authenticate, createRescueRecord);
router.put('/rescue/:id', authenticate, authorize('admin', 'super_admin'), updateRescueRecord);

export default router;
