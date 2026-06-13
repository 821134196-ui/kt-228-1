import { Router } from 'express';
import {
  createCoach,
  updateCoach,
  getCoach,
  listCoaches,
  getSchedule,
  createSchedule,
  getAvailableSlots,
  createBooking,
  confirmBooking,
  completeBooking,
  cancelBooking,
  addFeedback,
  getBooking,
  listBookings,
} from './coach.controller';
import { authenticate, authorize, validateRequest } from '@shared';
import {
  createCoachSchema,
  updateCoachSchema,
  createScheduleSchema,
  createBookingSchema,
  listCoachesSchema,
  listBookingsSchema,
  feedbackSchema,
} from './schemas';

const router = Router();

router.get('/', validateRequest(listCoachesSchema, 'query'), listCoaches);
router.get('/bookings', authenticate, validateRequest(listBookingsSchema, 'query'), listBookings);
router.get('/:id', getCoach);
router.get('/:coachId/schedule', getSchedule);
router.get('/:coachId/available/:date', getAvailableSlots);
router.get('/bookings/:id', authenticate, getBooking);

router.post(
  '/',
  authenticate,
  authorize('admin', 'super_admin'),
  validateRequest(createCoachSchema),
  createCoach
);

router.put(
  '/:id',
  authenticate,
  authorize('admin', 'super_admin'),
  validateRequest(updateCoachSchema),
  updateCoach
);

router.post(
  '/schedule',
  authenticate,
  authorize('coach', 'admin', 'super_admin'),
  validateRequest(createScheduleSchema),
  createSchedule
);

router.post(
  '/bookings',
  authenticate,
  validateRequest(createBookingSchema),
  createBooking
);

router.post(
  '/bookings/:id/confirm',
  authenticate,
  authorize('coach', 'admin', 'super_admin'),
  confirmBooking
);

router.post(
  '/bookings/:id/complete',
  authenticate,
  authorize('coach', 'admin', 'super_admin'),
  completeBooking
);

router.post(
  '/bookings/:id/cancel',
  authenticate,
  cancelBooking
);

router.post(
  '/bookings/:id/feedback',
  authenticate,
  validateRequest(feedbackSchema),
  addFeedback
);

export default router;
