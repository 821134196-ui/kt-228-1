import { Transaction, Op } from 'sequelize';
import dayjs from 'dayjs';
import Coach from './models/Coach';
import CoachSchedule from './models/CoachSchedule';
import CourseBooking from './models/CourseBooking';
import { AppError, generateOrderNo, calculatePagination, getRedisClient, RedisLock } from '@shared';
import { CoachLevel, BookingStatus, PaginationResult, CourseType } from '@shared/types';

export class CoachService {
  async createCoach(data: Partial<Coach>): Promise<Coach> {
    return Coach.create(data);
  }

  async updateCoach(id: string, data: Partial<Coach>): Promise<Coach> {
    const coach = await Coach.findByPk(id);
    if (!coach) throw new AppError('Coach not found', 404);
    await coach.update(data);
    return coach;
  }

  async getCoach(id: string): Promise<Coach> {
    const coach = await Coach.findByPk(id);
    if (!coach) throw new AppError('Coach not found', 404);
    return coach;
  }

  async listCoaches(params: {
    level?: CoachLevel;
    status?: string;
    page: number;
    pageSize: number;
  }): Promise<PaginationResult<Coach>> {
    const { level, status, page, pageSize } = params;
    const { offset, limit } = calculatePagination(page, pageSize);
    const where: Record<string, unknown> = {};
    if (level) where.level = level;
    if (status) where.status = status;

    const { count, rows } = await Coach.findAndCountAll({
      where,
      offset,
      limit,
      order: [['rating', 'DESC'], ['totalSessions', 'DESC']],
    });

    return {
      list: rows,
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / limit),
    };
  }

  async getCoachSchedule(coachId: string, startDate: string, endDate: string): Promise<CoachSchedule[]> {
    await this.getCoach(coachId);
    return CoachSchedule.findAll({
      where: {
        coachId,
        date: { [Op.between]: [startDate, endDate] },
      },
      order: [['date', 'ASC'], ['startTime', 'ASC']],
    });
  }

  async createSchedule(data: Partial<CoachSchedule>): Promise<CoachSchedule> {
    return CoachSchedule.create(data);
  }

  async getAvailableSlots(coachId: string, date: string): Promise<CoachSchedule[]> {
    const schedules = await CoachSchedule.findAll({
      where: {
        coachId,
        date,
        isAvailable: true,
      },
    });

    const bookings = await CourseBooking.findAll({
      where: {
        coachId,
        date,
        status: { [Op.in]: ['pending', 'confirmed'] },
      },
    });

    return schedules.filter((s => {
      return !bookings.some(b => {
        const sStart = parseInt(s.startTime.replace(':', ''));
        const sEnd = parseInt(s.endTime.replace(':', ''));
        const bStart = parseInt(b.startTime.replace(':', ''));
        const bEnd = parseInt(b.endTime.replace(':', ''));
        return (sStart < bEnd && sEnd > bStart);
      });
    });
  }

  async createBooking(data: {
    coachId: string;
    memberId?: string;
    customerName: string;
    customerPhone: string;
    courseType: CourseType;
    date: string;
    startTime: string;
    endTime: string;
    participants: number;
    note?: string;
  }): Promise<CourseBooking> {
    const { coachId, date, startTime, endTime } = data;
    const redis = await getRedisClient();
    const lock = new RedisLock(redis, `coach_booking:${coachId}:${date}:${startTime}`);

    const acquired = await lock.acquire(5000);
    if (!acquired) throw new AppError('This time slot is being booked, please try again', 429);

    const sequelizeInstance = (await import('@shared/db/sequelize')).default;
    const t: Transaction = await sequelizeInstance.transaction();

    try {
      const coach = await Coach.findByPk(coachId, { transaction: t, lock: t.LOCK.UPDATE });
      if (!coach) throw new AppError('Coach not found', 404);
      if (coach.status !== 'active') throw new AppError('Coach is not available', 400);

      const conflict = await CourseBooking.findOne({
        where: {
          coachId,
          date,
          status: { [Op.in]: ['pending', 'confirmed'] },
          [Op.and]: [
            { startTime: { [Op.lt]: endTime } },
            { endTime: { [Op.gt]: startTime } },
          ],
        },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (conflict) throw new AppError('Time slot already booked', 400);

      const schedule = await CoachSchedule.findOne({
        where: {
          coachId,
          date,
          isAvailable: true,
        },
        transaction: t,
      });

      if (!schedule) throw new AppError('Coach has no available schedule for this date', 400);

      const durationHours = this.calculateDuration(startTime, endTime);
      const courseMultiplier = data.courseType === 'private' ? 1.5 : 1;
      const originalPrice = Number(coach.hourlyRate) * durationHours * courseMultiplier;

      const booking = await CourseBooking.create(
        {
          bookingNo: generateOrderNo('CBK'),
          coachId,
          memberId: data.memberId,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          courseType: data.courseType,
          date: new Date(date),
          startTime,
          endTime,
          participants: data.participants,
          originalPrice,
          actualPrice: originalPrice,
          status: 'pending',
          note: data.note,
        },
        { transaction: t }
      );

      await t.commit();
      return booking;
    } catch (err) {
      await t.rollback();
      throw err;
    } finally {
      await lock.release();
    }
  }

  private calculateDuration(startTime: string, endTime: string): number {
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    return (eh * 60 + em - sh * 60 - sm) / 60;
  }

  async confirmBooking(bookingId: string): Promise<CourseBooking> {
    const booking = await CourseBooking.findByPk(bookingId);
    if (!booking) throw new AppError('Booking not found', 404);
    if (booking.status !== 'pending') throw new AppError('Booking cannot be confirmed', 400);
    await booking.update({ status: 'confirmed', confirmedAt: new Date() });
    return booking;
  }

  async completeBooking(bookingId: string): Promise<CourseBooking> {
    const booking = await CourseBooking.findByPk(bookingId);
    if (!booking) throw new AppError('Booking not found', 404);
    if (booking.status !== 'confirmed') throw new AppError('Booking cannot be completed', 400);
    await booking.update({ status: 'completed', completedAt: new Date() });

    const coach = await Coach.findByPk(booking.coachId);
    if (coach) {
      await coach.update({ totalSessions: coach.totalSessions + 1 });
    }
    return booking;
  }

  async cancelBooking(bookingId: string, reason?: string): Promise<CourseBooking> {
    const booking = await CourseBooking.findByPk(bookingId);
    if (!booking) throw new AppError('Booking not found', 404);
    if (booking.status === 'completed' || booking.status === 'cancelled') {
      throw new AppError('Booking cannot be cancelled', 400);
    }
    await booking.update({ status: 'cancelled', cancelledAt: new Date(), cancelReason: reason });
    return booking;
  }

  async addFeedback(bookingId: string, rating: number, feedback?: string): Promise<CourseBooking> {
    const booking = await CourseBooking.findByPk(bookingId);
    if (!booking) throw new AppError('Booking not found', 404);
    if (booking.status !== 'completed') throw new AppError('Cannot add feedback to incomplete booking', 400);
    await booking.update({ rating, feedback });

    const coach = await Coach.findByPk(booking.coachId);
    if (coach) {
      const newAvg = (coach.rating * coach.totalSessions + rating) / (coach.totalSessions + 1);
      await coach.update({ rating: Math.round(newAvg * 10) / 10 });
    }
    return booking;
  }

  async getBooking(id: string): Promise<CourseBooking> {
    const booking = await CourseBooking.findByPk(id, { include: [Coach] });
    if (!booking) throw new AppError('Booking not found', 404);
    return booking;
  }

  async listBookings(params: {
    coachId?: string;
    memberId?: string;
    status?: BookingStatus;
    startDate?: string;
    endDate?: string;
    page: number;
    pageSize: number;
  }): Promise<PaginationResult<CourseBooking>> {
    const { coachId, memberId, status, startDate, endDate, page, pageSize } = params;
    const { offset, limit } = calculatePagination(page, pageSize);

    const where: Record<string, unknown> = {};
    if (coachId) where.coachId = coachId;
    if (memberId) where.memberId = memberId;
    if (status) where.status = status;
    if (startDate && endDate) {
      where.date = { [Op.between]: [startDate, endDate] };
    } else if (startDate) {
      where.date = { [Op.gte]: startDate };
    } else if (endDate) {
      where.date = { [Op.lte]: endDate };
    }

    const { count, rows } = await CourseBooking.findAndCountAll({
      where,
      offset,
      limit,
      include: [Coach],
      order: [['date', 'DESC'], ['startTime', 'DESC']],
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

export default new CoachService();
