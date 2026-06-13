import { Router } from 'express';
import {
  getDashboard,
  getTicketSalesTrend,
  getCoachUtilization,
  getSlopeHeatmap,
  getRevenueBreakdown,
} from './analytics.controller';
import { authenticate, authorize } from '@shared';

const router = Router();

router.get('/dashboard', authenticate, authorize('admin', 'super_admin'), getDashboard);
router.get('/ticket-sales-trend', authenticate, authorize('admin', 'super_admin'), getTicketSalesTrend);
router.get('/coach-utilization', authenticate, authorize('admin', 'super_admin'), getCoachUtilization);
router.get('/slope-heatmap', authenticate, getSlopeHeatmap);
router.get('/revenue-breakdown', authenticate, authorize('admin', 'super_admin'), getRevenueBreakdown);

export default router;
