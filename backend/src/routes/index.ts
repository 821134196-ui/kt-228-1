import { Router } from 'express';
import ticketRoutes from '@modules/ticket/ticket.routes';
import slopeRoutes from '@modules/slope/slope.routes';
import coachRoutes from '@modules/coach/coach.routes';
import rentalRoutes from '@modules/rental/rental.routes';
import memberRoutes from '@modules/member/member.routes';
import safetyRoutes from '@modules/safety/safety.routes';
import analyticsRoutes from '@modules/analytics/analytics.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'ski-resort-api',
    version: '1.0.0',
  });
});

router.use('/tickets', ticketRoutes);
router.use('/slopes', slopeRoutes);
router.use('/coaches', coachRoutes);
router.use('/rentals', rentalRoutes);
router.use('/members', memberRoutes);
router.use('/safety', safetyRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
