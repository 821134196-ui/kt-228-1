import { Request, Response, NextFunction } from 'express';
import memberService from './member.service';
import { successResponse, AuthenticatedRequest } from '@shared';

export const createMember = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const member = await memberService.createMember(req.body);
    successResponse(res, member, 'Member created', 201);
  } catch (err) { next(err); }
};

export const updateMember = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const member = await memberService.updateMember(req.params.id, req.body);
    successResponse(res, member, 'Member updated');
  } catch (err) { next(err); }
};

export const getMember = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const member = await memberService.getMember(req.params.id);
    successResponse(res, member);
  } catch (err) { next(err); }
};

export const getMyProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user?.memberId) {
      return next(new (require('@shared').AppError)('Member not found', 404));
    }
    const member = await memberService.getMember(req.user.memberId);
    successResponse(res, member);
  } catch (err) { next(err); }
};

export const listMembers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { level, status, keyword, page, pageSize } = req.query as any;
    const result = await memberService.listMembers({ level, status, keyword, page, pageSize });
    successResponse(res, result);
  } catch (err) { next(err); }
};

export const rechargeBalance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const member = await memberService.rechargeBalance(req.params.id, req.body.amount);
    successResponse(res, member, 'Balance recharged');
  } catch (err) { next(err); }
};

export const adjustPoints = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const member = await memberService.adjustPoints(
      req.params.id,
      req.body.points,
      req.body.description,
      req.body.sourceType,
      req.body.sourceId,
      req.user?.userId
    );
    successResponse(res, member, 'Points adjusted');
  } catch (err) { next(err); }
};

export const acknowledgeSafety = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.memberId) {
      return next(new (require('@shared').AppError)('Member not found', 404));
    }
    const member = await memberService.acknowledgeSafety(req.user.memberId);
    successResponse(res, member, 'Safety acknowledged');
  } catch (err) { next(err); }
};

export const getPointsLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, pageSize } = req.query as any;
    const result = await memberService.getPointsLogs(req.params.id, page, pageSize);
    successResponse(res, result);
  } catch (err) { next(err); }
};

export const getLevelConfig = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const config = await memberService.getLevelConfig();
    successResponse(res, config);
  } catch (err) { next(err); }
};
