import { Request, Response, NextFunction } from 'express';
import ticketService from './ticket.service';
import { successResponse, AuthenticatedRequest } from '@shared';

export const createProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await ticketService.createProduct(req.body);
    successResponse(res, product, 'Ticket product created', 201);
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await ticketService.updateProduct(req.params.id, req.body);
    successResponse(res, product, 'Ticket product updated');
  } catch (err) {
    next(err);
  }
};

export const getProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await ticketService.getProduct(req.params.id);
    successResponse(res, product);
  } catch (err) {
    next(err);
  }
};

export const listProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { type, isActive, page, pageSize } = req.query as unknown as {
      type?: string;
      isActive?: boolean;
      page: number;
      pageSize: number;
    };
    const result = await ticketService.listProducts({ type, isActive, page, pageSize });
    successResponse(res, result);
  } catch (err) {
    next(err);
  }
};

export const getRemainingQuota = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { productId, date } = req.params;
    const result = await ticketService.getRemainingQuota(productId, date);
    successResponse(res, result);
  } catch (err) {
    next(err);
  }
};

export const purchaseTickets = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await ticketService.purchaseTickets(req.body);
    successResponse(res, result, 'Tickets purchased successfully', 201);
  } catch (err) {
    next(err);
  }
};

export const confirmPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tickets = await ticketService.confirmPayment(req.params.orderNo);
    successResponse(res, tickets, 'Payment confirmed');
  } catch (err) {
    next(err);
  }
};

export const redeemTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await ticketService.redeemTicket(req.body);
    successResponse(res, result, 'Ticket redeemed successfully');
  } catch (err) {
    next(err);
  }
};

export const getTicketRedemptions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const redemptions = await ticketService.getTicketRedemptions(req.params.id);
    successResponse(res, redemptions);
  } catch (err) {
    next(err);
  }
};

export const refundTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const ticket = await ticketService.refundTicket(req.params.id, req.body.reason);
    successResponse(res, ticket, 'Ticket refunded');
  } catch (err) {
    next(err);
  }
};

export const getTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const ticket = await ticketService.getTicket(req.params.id);
    successResponse(res, ticket);
  } catch (err) {
    next(err);
  }
};

export const listTickets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, pageSize, status, memberId, startDate, endDate } = req.query as unknown as {
      page: number;
      pageSize: number;
      status?: any;
      memberId?: string;
      startDate?: string;
      endDate?: string;
    };
    const result = await ticketService.listTickets({ page, pageSize, status, memberId, startDate, endDate });
    successResponse(res, result);
  } catch (err) {
    next(err);
  }
};
