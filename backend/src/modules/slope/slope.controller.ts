import { Request, Response, NextFunction } from 'express';
import slopeService from './slope.service';
import { successResponse } from '@shared';

export const createSlope = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const slope = await slopeService.create(req.body);
    successResponse(res, slope, 'Slope created', 201);
  } catch (err) {
    next(err);
  }
};

export const updateSlope = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const slope = await slopeService.update(req.params.id, req.body);
    successResponse(res, slope, 'Slope updated');
  } catch (err) {
    next(err);
  }
};

export const getSlope = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const slope = await slopeService.getById(req.params.id);
    successResponse(res, slope);
  } catch (err) {
    next(err);
  }
};

export const getSlopeByCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const slope = await slopeService.getByCode(req.params.code);
    successResponse(res, slope);
  } catch (err) {
    next(err);
  }
};

export const listSlopes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { difficulty, status, isOpen } = req.query as any;
    const slopes = await slopeService.list({ difficulty, status, isOpen });
    successResponse(res, slopes);
  } catch (err) {
    next(err);
  }
};

export const updateCondition = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const slope = await slopeService.updateCondition(req.params.id, req.body);
    successResponse(res, slope, 'Condition updated');
  } catch (err) {
    next(err);
  }
};

export const setWarning = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const slope = await slopeService.setWarning(req.params.id, req.body.warningMessage);
    successResponse(res, slope, 'Warning set');
  } catch (err) {
    next(err);
  }
};

export const closeSlope = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const slope = await slopeService.close(req.params.id, req.body.reason);
    successResponse(res, slope, 'Slope closed');
  } catch (err) {
    next(err);
  }
};

export const openSlope = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const slope = await slopeService.open(req.params.id);
    successResponse(res, slope, 'Slope opened');
  } catch (err) {
    next(err);
  }
};

export const getStats = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await slopeService.getOpenCount();
    successResponse(res, stats);
  } catch (err) {
    next(err);
  }
};
