import { Transaction, Op } from 'sequelize';
import dayjs from 'dayjs';
import TicketProduct from './models/TicketProduct';
import Ticket from './models/Ticket';
import TicketRedemption from './models/TicketRedemption';
import { getRedisClient, RedisLock, AppError, generateOrderNo, generateTicketCode, calculatePagination } from '@shared';
import { PaginationResult, TicketStatus } from '@shared/types';

interface PurchaseParams {
  ticketProductId: string;
  memberId?: string;
  holderName: string;
  holderPhone: string;
  holderIdNumber?: string;
  useDate: string;
  timeSlot?: string;
  quantity: number;
  includeInsurance: boolean;
}

interface RedeemParams {
  ticketCode: string;
  gateId: string;
  gateName?: string;
  redemptionType: 'entry' | 'exit' | 'reentry';
  operatorId?: string;
  deviceInfo?: Record<string, unknown>;
}

export class TicketService {
  async createProduct(data: Partial<TicketProduct>): Promise<TicketProduct> {
    return TicketProduct.create(data);
  }

  async updateProduct(id: string, data: Partial<TicketProduct>): Promise<TicketProduct> {
    const product = await TicketProduct.findByPk(id);
    if (!product) {
      throw new AppError('Ticket product not found', 404);
    }
    await product.update(data);
    return product;
  }

  async getProduct(id: string): Promise<TicketProduct> {
    const product = await TicketProduct.findByPk(id);
    if (!product) {
      throw new AppError('Ticket product not found', 404);
    }
    return product;
  }

  async listProducts(params: {
    type?: string;
    isActive?: boolean;
    page: number;
    pageSize: number;
  }): Promise<PaginationResult<TicketProduct>> {
    const { type, isActive, page, pageSize } = params;
    const { offset, limit } = calculatePagination(page, pageSize);

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (isActive !== undefined) where.isActive = isActive;

    const { count, rows } = await TicketProduct.findAndCountAll({
      where,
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

  async getRemainingQuota(productId: string, useDate: string): Promise<{ quota: number; sold: number; remaining: number }> {
    const product = await this.getProduct(productId);
    const date = dayjs(useDate).format('YYYY-MM-DD');

    const sold = await Ticket.count({
      where: {
        ticketProductId: productId,
        useDate: date,
        status: { [Op.ne]: 'refunded' as TicketStatus },
      },
    });

    return {
      quota: product.dailyQuota,
      sold,
      remaining: Math.max(0, product.dailyQuota - sold),
    };
  }

  async purchaseTickets(params: PurchaseParams): Promise<{ tickets: Ticket[]; orderNo: string }> {
    const { ticketProductId, useDate, quantity, includeInsurance } = params;
    const date = dayjs(useDate).format('YYYY-MM-DD');
    const redis = await getRedisClient();
    const lock = new RedisLock(redis, `ticket_quota:${ticketProductId}:${date}`);

    const acquired = await lock.acquire(10000);
    if (!acquired) {
      throw new AppError('System busy, please try again later', 429);
    }

    const sequelizeInstance = (await import('@shared/db/sequelize')).default;
    const t: Transaction = await sequelizeInstance.transaction();

    try {
      const product = await TicketProduct.findByPk(ticketProductId, { transaction: t });
      if (!product || !product.isActive) {
        throw new AppError('Ticket product not available', 400);
      }

      if (dayjs(date).isBefore(dayjs(product.validFrom).startOf('day')) ||
          dayjs(date).isAfter(dayjs(product.validTo).endOf('day'))) {
        throw new AppError('Selected date is outside valid range', 400);
      }

      const soldCount = await Ticket.count({
        where: {
          ticketProductId,
          useDate: date,
          status: { [Op.ne]: 'refunded' as TicketStatus },
        },
        transaction: t,
      });

      if (soldCount + quantity > product.dailyQuota) {
        throw new AppError(`Insufficient quota, remaining: ${product.dailyQuota - soldCount}`, 400);
      }

      const orderNo = generateOrderNo('TKT');
      const timeSlotPrice = params.timeSlot && product.timeSlotPricing?.[params.timeSlot] || 0;
      const unitPrice = Number(product.basePrice) + timeSlotPrice;
      const insuranceFee = includeInsurance ? Number(product.insurancePrice) : 0;

      const tickets: Ticket[] = [];
      for (let i = 0; i < quantity; i++) {
        const ticket = await Ticket.create(
          {
            ticketCode: generateTicketCode(),
            ticketProductId,
            orderNo,
            memberId: params.memberId,
            holderName: params.holderName,
            holderPhone: params.holderPhone,
            holderIdNumber: params.holderIdNumber,
            useDate: new Date(date),
            timeSlot: params.timeSlot,
            originalPrice: unitPrice,
            actualPrice: unitPrice,
            insuranceFee,
            insuranceInfo: includeInsurance
              ? { holderName: params.holderName, holderIdNumber: params.holderIdNumber, purchasedAt: new Date() }
              : undefined,
            status: 'pending_payment',
          },
          { transaction: t }
        );
        tickets.push(ticket);
      }

      await TicketProduct.update(
        { soldCount: product.soldCount + quantity },
        { where: { id: ticketProductId }, transaction: t }
      );

      await t.commit();
      return { tickets, orderNo };
    } catch (err) {
      await t.rollback();
      throw err;
    } finally {
      await lock.release();
    }
  }

  async confirmPayment(orderNo: string): Promise<Ticket[]> {
    const tickets = await Ticket.findAll({ where: { orderNo } });
    if (tickets.length === 0) {
      throw new AppError('Order not found', 404);
    }

    for (const ticket of tickets) {
      if (ticket.status !== 'pending_payment') {
        throw new AppError(`Ticket ${ticket.ticketCode} is not in pending state`, 400);
      }
    }

    await Ticket.update(
      { status: 'paid' as TicketStatus, paidAt: new Date() },
      { where: { orderNo } }
    );

    return Ticket.findAll({ where: { orderNo } });
  }

  async redeemTicket(params: RedeemParams): Promise<{ ticket: Ticket; redemption: TicketRedemption }> {
    const { ticketCode, gateId, gateName, redemptionType, operatorId, deviceInfo } = params;
    const redis = await getRedisClient();
    const lock = new RedisLock(redis, `ticket_redeem:${ticketCode}`);

    const acquired = await lock.acquire(5000);
    if (!acquired) {
      throw new AppError('Ticket is being processed, please try again', 429);
    }

    const sequelizeInstance = (await import('@shared/db/sequelize')).default;
    const t: Transaction = await sequelizeInstance.transaction();

    try {
      const ticket = await Ticket.findOne({
        where: { ticketCode },
        lock: t.LOCK.UPDATE,
        transaction: t,
      });

      if (!ticket) {
        throw new AppError('Ticket not found', 404);
      }

      if (ticket.status !== 'paid') {
        throw new AppError(`Ticket not valid for redemption, current status: ${ticket.status}`, 400);
      }

      const today = dayjs().format('YYYY-MM-DD');
      const ticketDate = dayjs(ticket.useDate).format('YYYY-MM-DD');
      if (today !== ticketDate) {
        throw new AppError('Ticket is not valid for today', 400);
      }

      if (redemptionType === 'entry') {
        const lastEntry = await TicketRedemption.findOne({
          where: { ticketId: ticket.id, redemptionType: 'entry' },
          order: [['redeemedAt', 'DESC']],
          transaction: t,
        });
        if (lastEntry) {
          throw new AppError('Ticket already used for entry today', 400);
        }
      }

      if (redemptionType === 'reentry' || redemptionType === 'exit') {
        const hasEntry = await TicketRedemption.findOne({
          where: { ticketId: ticket.id, redemptionType: 'entry' },
          transaction: t,
        });
        if (!hasEntry) {
          throw new AppError('Please enter first before exit/reentry', 400);
        }
      }

      if (redemptionType === 'entry') {
        await ticket.update({ status: 'used' as TicketStatus }, { transaction: t });
      }

      const redemption = await TicketRedemption.create(
        {
          ticketId: ticket.id,
          ticketCode,
          gateId,
          gateName,
          redemptionType,
          operatorId,
          deviceInfo,
        },
        { transaction: t }
      );

      await t.commit();
      return { ticket, redemption };
    } catch (err) {
      await t.rollback();
      throw err;
    } finally {
      await lock.release();
    }
  }

  async getTicketRedemptions(ticketId: string): Promise<TicketRedemption[]> {
    return TicketRedemption.findAll({
      where: { ticketId },
      order: [['redeemedAt', 'DESC']],
    });
  }

  async refundTicket(ticketId: string, reason?: string): Promise<Ticket> {
    const ticket = await Ticket.findByPk(ticketId);
    if (!ticket) {
      throw new AppError('Ticket not found', 404);
    }

    if (ticket.status === 'used' || ticket.status === 'refunded') {
      throw new AppError(`Cannot refund ticket with status: ${ticket.status}`, 400);
    }

    if (ticket.status === 'used') {
      const used = await TicketRedemption.count({ where: { ticketId: ticket.id } });
      if (used > 0) {
        throw new AppError('Cannot refund ticket that has been redeemed', 400);
      }
    }

    await ticket.update({ status: 'refunded' as TicketStatus, refundedAt: new Date() });

    const product = await TicketProduct.findByPk(ticket.ticketProductId);
    if (product) {
      await product.update({ soldCount: Math.max(0, product.soldCount - 1) });
    }

    return ticket;
  }

  async getTicket(id: string): Promise<Ticket> {
    const ticket = await Ticket.findByPk(id, { include: [TicketProduct] });
    if (!ticket) {
      throw new AppError('Ticket not found', 404);
    }
    return ticket;
  }

  async listTickets(params: {
    page: number;
    pageSize: number;
    status?: TicketStatus;
    memberId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<PaginationResult<Ticket>> {
    const { page, pageSize, status, memberId, startDate, endDate } = params;
    const { offset, limit } = calculatePagination(page, pageSize);

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (memberId) where.memberId = memberId;
    if (startDate && endDate) {
      where.useDate = { [Op.between]: [startDate, endDate] };
    } else if (startDate) {
      where.useDate = { [Op.gte]: startDate };
    } else if (endDate) {
      where.useDate = { [Op.lte]: endDate };
    }

    const { count, rows } = await Ticket.findAndCountAll({
      where,
      offset,
      limit,
      include: [TicketProduct],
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

  async expireTickets(): Promise<number> {
    const today = dayjs().format('YYYY-MM-DD');
    const [affectedCount] = await Ticket.update(
      { status: 'expired' as TicketStatus, expiredAt: new Date() },
      {
        where: {
          status: { [Op.in]: ['pending_payment', 'paid'] as TicketStatus[] },
          useDate: { [Op.lt]: today },
        },
      }
    );
    return affectedCount;
  }
}

export default new TicketService();
