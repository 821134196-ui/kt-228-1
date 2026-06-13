import { Request, Response, NextFunction } from 'express';
import analyticsService from './analytics.service';
import { successResponse } from '@shared';

export const getDashboard = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await analyticsService.getDashboardStats();
    successResponse(res, stats);
  } catch (err) { next(err); }
};

export const getTicketSalesTrend = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const days = parseInt(req.query.days as string) || 7;
    const data = await analyticsService.getTicketSalesTrend(days);
    successResponse(res, data);
  } catch (err) { next(err); }
};

export const getCoachUtilization = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const days = parseInt(req.query.days as string) || 7;
    const data = await analyticsService.getCoachUtilization(days);
    successResponse(res, data);
  } catch (err) { next(err); }
};

export const getSlopeHeatmap = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await analyticsService.getSlopeHeatmap();
    successResponse(res, data);
  } catch (err) { next(err); }
};

export const getRevenueBreakdown = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await analyticsService.getRevenueBreakdown();
    successResponse(res, data);
  } catch (err) { next(err); }
};
