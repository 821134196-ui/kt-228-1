import { Transaction, Op } from 'sequelize';
import dayjs from 'dayjs';
import RentalItem from './models/RentalItem';
import RentalOrder from './models/RentalOrder';
import RentalOrderItem from './models/RentalOrderItem';
import { AppError, generateOrderNo, calculatePagination, getRedisClient, RedisLock } from '@shared';
import { RentalCategory, RentalStatus, PaginationResult, RentalOrderStatus } from '@shared/types';

export class RentalService {
  async createItem(data: Partial<RentalItem>): Promise<RentalItem> {
    return RentalItem.create(data);
  }

  async updateItem(id: string, data: Partial<RentalItem>): Promise<RentalItem> {
    const item = await RentalItem.findByPk(id);
    if (!item) throw new AppError('Rental item not found', 404);
    await item.update(data);
    return item;
  }

  async getItem(id: string): Promise<RentalItem> {
    const item = await RentalItem.findByPk(id);
    if (!item) throw new AppError('Rental item not found', 404);
    return item;
  }

  async listItems(params: {
    category?: RentalCategory;
    status?: RentalStatus;
    size?: string;
    gender?: string;
    page: number;
    pageSize: number;
  }): Promise<PaginationResult<RentalItem>> {
    const { category, status, size, gender, page, pageSize } = params;
    const { offset, limit } = calculatePagination(page, pageSize);
    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (status) where.status = status;
    if (size) where.size = size;
    if (gender) where.gender = gender;

    const { count, rows } = await RentalItem.findAndCountAll({
      where,
      offset,
      limit,
      order: [['category', 'ASC'], ['size', 'ASC']],
    });

    return {
      list: rows,
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / limit),
    };
  }

  async getInventoryStats(): Promise<Record<string, { total: number; available: number; rented: number }>> {
    const categories: RentalCategory[] = ['ski', 'snowboard', 'boots', 'helmet', 'goggles', 'gloves', 'clothing'];
    const stats: Record<string, { total: number; available: number; rented: number }> = {};

    for (const cat of categories) {
      const [total, available, rented] = await Promise.all([
        RentalItem.count({ where: { category: cat } }),
        RentalItem.count({ where: { category: cat, status: 'available' } }),
        RentalItem.count({ where: { category: cat, status: 'rented' } }),
      ]);
      stats[cat] = { total, available, rented };
    }

    return stats;
  }

  async getSizeAvailability(category: RentalCategory): Promise<Record<string, { total: number; available: number }>> {
    const items = await RentalItem.findAll({ where: { category } });
    const sizeMap: Record<string, { total: number; available: number }> = {};

    for (const item of items) {
      if (!sizeMap[item.size]) {
        sizeMap[item.size] = { total: 0, available: 0 };
      }
      sizeMap[item.size].total++;
      if (item.status === 'available') sizeMap[item.size].available++;
    }

    return sizeMap;
  }

  async createOrder(data: {
    memberId?: string;
    customerName: string;
    customerPhone: string;
    customerIdNumber?: string;
    ticketId?: string;
    rentalStart: string;
    rentalEnd: string;
    items: { rentalItemId: string; days: number }[];
    notes?: string;
  }): Promise<{ order: RentalOrder; orderItems: RentalOrderItem[] }> {
    const redis = await getRedisClient();
    const sequelizeInstance = (await import('@shared/db/sequelize')).default;
    const t: Transaction = await sequelizeInstance.transaction();

    try {
      const locks: RedisLock[] = [];
      for (const item of data.items) {
        const lock = new RedisLock(redis, `rental_item:${item.rentalItemId}`);
        const acquired = await lock.acquire(5000);
        if (!acquired) {
          for (const l of locks) await l.release();
          throw new AppError('Some items are being processed, please try again', 429);
        }
        locks.push(lock);
      }

      try {
        const rentalItems = await RentalItem.findAll({
          where: { id: { [Op.in]: data.items.map(i => i.rentalItemId) } },
          transaction: t,
          lock: t.LOCK.UPDATE,
        });

        if (rentalItems.length !== data.items.length) {
          throw new AppError('Some rental items not found', 400);
        }

        for (const item of rentalItems) {
          if (item.status !== 'available') {
            throw new AppError(`Item ${item.name} (${item.size}) is not available`, 400);
          }
        }

        const start = dayjs(data.rentalStart);
        const end = dayjs(data.rentalEnd);
        const totalDays = Math.max(1, end.diff(start, 'day') + 1);

        let subtotal = 0;
        let totalDeposit = 0;
        const orderItems: RentalOrderItem[] = [];

        const order = await RentalOrder.create(
          {
            orderNo: generateOrderNo('REN'),
            memberId: data.memberId,
            customerName: data.customerName,
            customerPhone: data.customerPhone,
            customerIdNumber: data.customerIdNumber,
            ticketId: data.ticketId,
            rentalStart: start.toDate(),
            rentalEnd: end.toDate(),
            totalDays,
            totalItems: data.items.length,
            status: 'pending',
            notes: data.notes,
          },
          { transaction: t }
        );

        for (const itemData of data.items) {
          const rentalItem = rentalItems.find(ri => ri.id === itemData.rentalItemId)!;
          const days = Math.min(itemData.days, totalDays);
          const lineTotal = Number(rentalItem.dailyRate) * days;
          subtotal += lineTotal;
          totalDeposit += Number(rentalItem.depositAmount);

          const orderItem = await RentalOrderItem.create(
            {
              rentalOrderId: order.id,
              rentalItemId: rentalItem.id,
              itemName: rentalItem.name,
              itemCategory: rentalItem.category,
              itemSize: rentalItem.size,
              dailyRate: rentalItem.dailyRate,
              depositAmount: rentalItem.depositAmount,
              days,
              lineTotal,
            },
            { transaction: t }
          );
          orderItems.push(orderItem);

          await rentalItem.update({ status: 'rented', lastRentedAt: new Date() }, { transaction: t });
        }

        const totalAmount = subtotal + totalDeposit;
        await order.update(
          { subtotal, totalDeposit, totalAmount },
          { transaction: t }
        );

        await t.commit();
        return { order, orderItems };
      } finally {
        for (const lock of locks) await lock.release();
      }
    } catch (err) {
      await t.rollback();
      throw err;
    }
  }

  async pickupOrder(orderId: string, operatorId?: string): Promise<RentalOrder> {
    const order = await RentalOrder.findByPk(orderId);
    if (!order) throw new AppError('Rental order not found', 404);
    if (order.status !== 'pending') throw new AppError('Order cannot be picked up', 400);

    await order.update({
      status: 'picked_up',
      pickedUpAt: new Date(),
      pickupOperatorId: operatorId,
      actualPaid: order.totalAmount,
    });

    return order;
  }

  async returnOrder(
    orderId: string,
    params: {
      conditionOnReturn?: string;
      damageReport?: string;
      damageFee?: number;
      operatorId?: string;
    }
  ): Promise<RentalOrder> {
    const sequelizeInstance = (await import('@shared/db/sequelize')).default;
    const t: Transaction = await sequelizeInstance.transaction();

    try {
      const order = await RentalOrder.findByPk(orderId, { transaction: t });
      if (!order) throw new AppError('Rental order not found', 404);
      if (order.status !== 'picked_up') throw new AppError('Order cannot be returned', 400);

      const orderItems = await RentalOrderItem.findAll({
        where: { rentalOrderId: orderId },
        transaction: t,
      });

      for (const item of orderItems) {
        const rentalItem = await RentalItem.findByPk(item.rentalItemId, { transaction: t });
        if (rentalItem) {
          const newStatus = params.damageFee && params.damageFee > 0 ? 'damaged' : 'available';
          await rentalItem.update({ status: newStatus as RentalStatus }, { transaction: t });
        }
        await item.update(
          {
            returned: true,
            returnedAt: new Date(),
            conditionOnReturn: params.conditionOnReturn,
          },
          { transaction: t }
        );
      }

      const damageFee = params.damageFee || 0;
      const returnDeposit = damageFee > 0 ? Math.max(0, Number(order.totalDeposit) - damageFee) : Number(order.totalDeposit);

      await order.update(
        {
          status: 'returned',
          returnedAt: new Date(),
          returnOperatorId: params.operatorId,
          damageReport: params.damageReport,
          damageFee,
          depositReturned: returnDeposit > 0,
          depositReturnedAt: returnDeposit > 0 ? new Date() : undefined,
        },
        { transaction: t }
      );

      await t.commit();
      return order;
    } catch (err) {
      await t.rollback();
      throw err;
    }
  }

  async getOrder(id: string): Promise<RentalOrder> {
    const order = await RentalOrder.findByPk(id, {
      include: [{ model: RentalOrderItem, as: 'items' }],
    });
    if (!order) throw new AppError('Rental order not found', 404);
    return order;
  }

  async listOrders(params: {
    memberId?: string;
    status?: RentalOrderStatus;
    startDate?: string;
    endDate?: string;
    page: number;
    pageSize: number;
  }): Promise<PaginationResult<RentalOrder>> {
    const { memberId, status, startDate, endDate, page, pageSize } = params;
    const { offset, limit } = calculatePagination(page, pageSize);

    const where: Record<string, unknown> = {};
    if (memberId) where.memberId = memberId;
    if (status) where.status = status;
    if (startDate && endDate) {
      where.rentalStart = { [Op.between]: [startDate, endDate] };
    }

    const { count, rows } = await RentalOrder.findAndCountAll({
      where,
      offset,
      limit,
      include: [RentalOrderItem],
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
}

RentalOrder.hasMany(RentalOrderItem, { as: 'items', foreignKey: 'rentalOrderId' });
RentalOrderItem.belongsTo(RentalOrder, { foreignKey: 'rentalOrderId' });

export default new RentalService();
