import { Router } from 'express';
import {
  createMember,
  updateMember,
  getMember,
  getMyProfile,
  listMembers,
  rechargeBalance,
  adjustPoints,
  acknowledgeSafety,
  getPointsLogs,
  getLevelConfig,
} from './member.controller';
import { authenticate, authorize, validateRequest } from '@shared';
import {
  createMemberSchema,
  updateMemberSchema,
  rechargeSchema,
  adjustPointsSchema,
  acknowledgeSafetySchema,
  listMembersSchema,
} from './schemas';

const router = Router();

router.get('/levels', getLevelConfig);
router.get('/me', authenticate, getMyProfile);
router.post('/me/safety', authenticate, validateRequest(acknowledgeSafetySchema), acknowledgeSafety);

router.get('/', authenticate, authorize('admin', 'super_admin'), validateRequest(listMembersSchema, 'query'), listMembers);
router.get('/:id', authenticate, getMember);
router.get('/:id/points-logs', authenticate, getPointsLogs);

router.post('/', authenticate, authorize('admin', 'super_admin'), validateRequest(createMemberSchema), createMember);
router.put('/:id', authenticate, validateRequest(updateMemberSchema), updateMember);

router.post('/:id/recharge', authenticate, authorize('admin', 'super_admin'), validateRequest(rechargeSchema), rechargeBalance);
router.post('/:id/points', authenticate, authorize('admin', 'super_admin'), validateRequest(adjustPointsSchema), adjustPoints);

export default router;
