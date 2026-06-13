import { Request, Response, NextFunction } from 'express';
import safetyService from './safety.service';
import { successResponse, AuthenticatedRequest } from '@shared';

export const getSafetyNotice = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const notice = safetyService.getSafetyNotice();
    successResponse(res, notice);
  } catch (err) { next(err); }
};

export const acknowledgeSafety = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await safetyService.acknowledge({
      memberId: req.user?.memberId,
      visitorName: req.body.visitorName,
      visitorPhone: req.body.visitorPhone,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
    successResponse(res, result, 'Safety acknowledged', 201);
  } catch (err) { next(err); }
};

export const createRescueRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const record = await safetyService.createRescueRecord(req.body);
    successResponse(res, record, 'Rescue record created', 201);
  } catch (err) { next(err); }
};

export const updateRescueRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const record = await safetyService.updateRescueRecord(req.params.id, req.body);
    successResponse(res, record, 'Rescue record updated');
  } catch (err) { next(err); }
};

export const getRescueRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const record = await safetyService.getRescueRecord(req.params.id);
    successResponse(res, record);
  } catch (err) { next(err); }
};

export const listRescueRecords = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, severity, startDate, endDate, page, pageSize } = req.query as any;
    const result = await safetyService.listRescueRecords({
      status, severity, startDate, endDate,
      page: page || 1,
      pageSize: pageSize || 20,
    });
    successResponse(res, result);
  } catch (err) { next(err); }
};
