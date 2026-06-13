import { Request, Response, NextFunction } from 'express';
import coachService from './coach.service';
import { successResponse, AuthenticatedRequest } from '@shared';

export const createCoach = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const coach = await coachService.createCoach(req.body);
    successResponse(res, coach, 'Coach created', 201);
  } catch (err) {
    next(err);
  }
};

export const updateCoach = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const coach = await coachService.updateCoach(req.params.id, req.body);
    successResponse(res, coach, 'Coach updated');
  } catch (err) {
    next(err);
  }
};

export const getCoach = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const coach = await coachService.getCoach(req.params.id);
    successResponse(res, coach);
  } catch (err) {
    next(err);
  }
};

export const listCoaches = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { level, status, page, pageSize } = req.query as any;
    const result = await coachService.listCoaches({ level, status, page, pageSize });
    successResponse(res, result);
  } catch (err) {
    next(err);
  }
};

export const getSchedule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { coachId } = req.params;
    const { startDate, endDate } = req.query as any;
    const schedule = await coachService.getCoachSchedule(
      coachId,
      startDate || new Date().toISOString().split('T')[0],
      endDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    );
    successResponse(res, schedule);
  } catch (err) {
    next(err);
  }
};

export const createSchedule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const schedule = await coachService.createSchedule(req.body);
    successResponse(res, schedule, 'Schedule created', 201);
  } catch (err) {
    next(err);
  }
};

export const getAvailableSlots = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { coachId, date } = req.params;
    const slots = await coachService.getAvailableSlots(coachId, date);
    successResponse(res, slots);
  } catch (err) {
    next(err);
  }
};

export const createBooking = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const booking = await coachService.createBooking(req.body);
    successResponse(res, booking, 'Booking created', 201);
  } catch (err) {
    next(err);
  }
};

export const confirmBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const booking = await coachService.confirmBooking(req.params.id);
    successResponse(res, booking, 'Booking confirmed');
  } catch (err) {
    next(err);
  }
};

export const completeBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const booking = await coachService.completeBooking(req.params.id);
    successResponse(res, booking, 'Booking completed');
  } catch (err) {
    next(err);
  }
};

export const cancelBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const booking = await coachService.cancelBooking(req.params.id, req.body.reason);
    successResponse(res, booking, 'Booking cancelled');
  } catch (err) {
    next(err);
  }
};

export const addFeedback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const booking = await coachService.addFeedback(req.params.id, req.body.rating, req.body.feedback);
    successResponse(res, booking, 'Feedback submitted');
  } catch (err) {
    next(err);
  }
};

export const getBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const booking = await coachService.getBooking(req.params.id);
    successResponse(res, booking);
  } catch (err) {
    next(err);
  }
};

export const listBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { coachId, memberId, status, startDate, endDate, page, pageSize } = req.query as any;
    const result = await coachService.listBookings({
      coachId, memberId, status, startDate, endDate, page, pageSize,
    });
    successResponse(res, result);
  } catch (err) {
    next(err);
  }
};
