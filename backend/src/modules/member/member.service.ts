import { Transaction, Op } from 'sequelize';
import Member from './models/Member';
import MemberPointsLog from './models/MemberPointsLog';
import { AppError, calculatePagination, generateOrderNo } from '@shared';
import { MemberLevel, PaginationResult } from '@shared/types';

const LEVEL_THRESHOLDS: Record<MemberLevel, number> = {
  bronze: 0,
  silver: 1000,
  gold: 5000,
  platinum: 20000,
  diamond: 50000,
};

export class MemberService {
  private calculateLevel(totalPoints: number): MemberLevel {
    let level: MemberLevel = 'bronze';
    for (const [lvl, threshold] of Object.entries(LEVEL_THRESHOLDS)) {
      if (totalPoints >= threshold) level = lvl as MemberLevel;
    }
    return level;
  }

  async createMember(data: Partial<Member>): Promise<Member> {
    return Member.create({
      ...data,
      memberNo: generateOrderNo('MEM'),
    });
  }

  async updateMember(id: string, data: Partial<Member>): Promise<Member> {
    const member = await Member.findByPk(id);
    if (!member) throw new AppError('Member not found', 404);
    await member.update(data);
    return member;
  }

  async getMember(id: string): Promise<Member> {
    const member = await Member.findByPk(id);
    if (!member) throw new AppError('Member not found', 404);
    return member;
  }

  async getMemberByUserId(userId: string): Promise<Member> {
    const member = await Member.findOne({ where: { userId } });
    if (!member) throw new AppError('Member not found', 404);
    return member;
  }

  async listMembers(params: {
    level?: MemberLevel;
    status?: string;
    keyword?: string;
    page: number;
    pageSize: number;
  }): Promise<PaginationResult<Member>> {
    const { level, status, keyword, page, pageSize } = params;
    const { offset, limit } = calculatePagination(page, pageSize);
    const where: Record<string, unknown> = {};
    if (level) where.level = level;
    if (status) where.status = status;
    if (keyword) {
      where[Op.or as any] = [
        { name: { [Op.like]: `%${keyword}%` } },
        { phone: { [Op.like]: `%${keyword}%` } },
        { memberNo: { [Op.like]: `%${keyword}%` } },
      ];
    }

    const { count, rows } = await Member.findAndCountAll({
      where,
      offset,
      limit,
      order: [['joinedAt', 'DESC']],
    });

    return {
      list: rows,
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / limit),
    };
  }

  async rechargeBalance(id: string, amount: number): Promise<Member> {
    const sequelizeInstance = (await import('@shared/db/sequelize')).default;
    const t: Transaction = await sequelizeInstance.transaction();
    try {
      const member = await Member.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!member) throw new AppError('Member not found', 404);
      const newBalance = Number(member.balance) + amount;
      await member.update({ balance: newBalance }, { transaction: t });
      await t.commit();
      return member;
    } catch (err) {
      await t.rollback();
      throw err;
    }
  }

  async adjustPoints(
    id: string,
    points: number,
    description: string,
    sourceType?: string,
    sourceId?: string,
    operatorId?: string
  ): Promise<Member> {
    const sequelizeInstance = (await import('@shared/db/sequelize')).default;
    const t: Transaction = await sequelizeInstance.transaction();
    try {
      const member = await Member.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!member) throw new AppError('Member not found', 404);

      const newPoints = Math.max(0, member.points + points);
      const newTotalPoints = Math.max(0, member.totalPoints + (points > 0 ? points : 0));
      const newLevel = this.calculateLevel(newTotalPoints);

      await member.update(
        { points: newPoints, totalPoints: newTotalPoints, level: newLevel },
        { transaction: t }
      );

      await MemberPointsLog.create(
        {
          memberId: id,
          type: points >= 0 ? 'earn' : 'spend',
          points,
          balanceAfter: newPoints,
          description,
          sourceType,
          sourceId,
          operatorId,
        },
        { transaction: t }
      );

      await t.commit();
      return member;
    } catch (err) {
      await t.rollback();
      throw err;
    }
  }

  async recordVisit(id: string, skiHours = 0, amountSpent = 0): Promise<Member> {
    const member = await Member.findByPk(id);
    if (!member) throw new AppError('Member not found', 404);
    await member.update({
      totalVisits: member.totalVisits + 1,
      totalSkiHours: member.totalSkiHours + skiHours,
      totalSpent: Number(member.totalSpent) + amountSpent,
      lastVisit: new Date(),
    });
    return member;
  }

  async acknowledgeSafety(id: string): Promise<Member> {
    const member = await Member.findByPk(id);
    if (!member) throw new AppError('Member not found', 404);
    await member.update({
      safetyAcknowledged: true,
      safetyAcknowledgedAt: new Date(),
    });
    return member;
  }

  async getPointsLogs(memberId: string, page = 1, pageSize = 20): Promise<PaginationResult<MemberPointsLog>> {
    const { offset, limit } = calculatePagination(page, pageSize);
    const { count, rows } = await MemberPointsLog.findAndCountAll({
      where: { memberId },
      offset,
      limit,
      order: [['createdAt', 'DESC']],
    });
    return {
      list: rows,
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / limit),
    };
  }

  async getLevelConfig(): Promise<Record<MemberLevel, number>> {
    return LEVEL_THRESHOLDS;
  }
}

export default new MemberService();
