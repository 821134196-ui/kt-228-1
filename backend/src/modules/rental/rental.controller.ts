import { Request, Response, NextFunction } from 'express';
import rentalService from './rental.service';
import { successResponse, AuthenticatedRequest } from '@shared';

export const createItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const item = await rentalService.createItem(req.body);
    successResponse(res, item, 'Rental item created', 201);
  } catch (err) {
    next(err);
  }
};

export const updateItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const item = await rentalService.updateItem(req.params.id, req.body);
    successResponse(res, item, 'Rental item updated');
  } catch (err) {
    next(err);
  }
};

export const getItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const item = await rentalService.getItem(req.params.id);
    successResponse(res, item);
  } catch (err) {
    next(err);
  }
};

export const listItems = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { category, status, size, gender, page, pageSize } = req.query as any;
    const result = await rentalService.listItems({ category, status, size, gender, page, pageSize });
    successResponse(res, result);
  } catch (err) {
    next(err);
  }
};

export const getInventoryStats = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await rentalService.getInventoryStats();
    successResponse(res, stats);
  } catch (err) {
    next(err);
  }
};

export const getSizeAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const availability = await rentalService.getSizeAvailability(req.params.category as any);
    successResponse(res, availability);
  } catch (err) {
    next(err);
  }
};

export const createOrder = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await rentalService.createOrder(req.body);
    successResponse(res, result, 'Rental order created', 201);
  } catch (err) {
    next(err);
  }
};

export const pickupOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const order = await rentalService.pickupOrder(req.params.id, req.body.operatorId);
    successResponse(res, order, 'Order picked up');
  } catch (err) {
    next(err);
  }
};

export const returnOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const order = await rentalService.returnOrder(req.params.id, req.body);
    successResponse(res, order, 'Order returned');
  } catch (err) {
    next(err);
  }
};

export const getOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const order = await rentalService.getOrder(req.params.id);
    successResponse(res, order);
  } catch (err) {
    next(err);
  }
};

export const listOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { memberId, status, startDate, endDate, page, pageSize } = req.query as any;
    const result = await rentalService.listOrders({ memberId, status, startDate, endDate, page, pageSize });
    successResponse(res, result);
  } catch (err) {
    next(err);
  }
};
