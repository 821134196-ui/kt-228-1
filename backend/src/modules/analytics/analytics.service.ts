import { Op, fn, col, literal } from 'sequelize';
import dayjs from 'dayjs';
import Ticket from '@modules/ticket/models/Ticket';
import TicketProduct from '@modules/ticket/models/TicketProduct';
import CourseBooking from '@modules/coach/models/CourseBooking';
import Coach from '@modules/coach/models/Coach';
import RentalOrder from '@modules/rental/models/RentalOrder';
import Member from '@modules/member/models/Member';
import TicketRedemption from '@modules/ticket/models/TicketRedemption';
import { getRedisClient } from '@shared';

export interface DashboardStats {
  today: {
    ticketsSold: number;
    ticketsRedeemed: number;
    ticketRevenue: number;
    bookings: number;
    rentalOrders: number;
    visitors: number;
  };
  revenue: {
    today: number;
    week: number;
    month: number;
  };
  slope: {
    total: number;
    open: number;
  };
  member: {
    total: number;
    active: number;
    newToday: number;
  };
}

export class AnalyticsService {
  async getDashboardStats(): Promise<DashboardStats> {
    const today = dayjs().format('YYYY-MM-DD');
    const weekAgo = dayjs().subtract(7, 'day').format('YYYY-MM-DD');
    const monthAgo = dayjs().subtract(30, 'day').format('YYYY-MM-DD');

    const [
      ticketsSoldToday,
      ticketsRedeemedToday,
      ticketRevenueToday,
      bookingsToday,
      rentalOrdersToday,
      revenueToday,
      revenueWeek,
      revenueMonth,
      slopeStats,
      memberTotal,
      memberActive,
      membersNewToday,
    ] = await Promise.all([
      Ticket.count({ where: { createdAt: { [Op.gte]: dayjs().startOf('day').toDate() } } }),
      TicketRedemption.count({ where: { redeemedAt: { [Op.gte]: dayjs().startOf('day').toDate() } } }),
      Ticket.sum('actualPrice', { where: { paidAt: { [Op.gte]: dayjs().startOf('day').toDate() } } }) || 0,
      CourseBooking.count({ where: { createdAt: { [Op.gte]: dayjs().startOf('day').toDate() } } }),
      RentalOrder.count({ where: { createdAt: { [Op.gte]: dayjs().startOf('day').toDate() } } }),
      Ticket.sum('actualPrice', { where: { paidAt: { [Op.gte]: dayjs().startOf('day').toDate() } } }) || 0,
      Ticket.sum('actualPrice', { where: { paidAt: { [Op.gte]: dayjs(weekAgo).toDate() } } }) || 0,
      Ticket.sum('actualPrice', { where: { paidAt: { [Op.gte]: dayjs(monthAgo).toDate() } } }) || 0,
      Promise.all([
        (await import('@modules/slope/models/Slope')).default.count(),
        (await import('@modules/slope/models/Slope')).default.count({ where: { isOpen: true } }),
      ]),
      Member.count(),
      Member.count({ where: { status: 'active' } }),
      Member.count({ where: { joinedAt: { [Op.gte]: dayjs().startOf('day').toDate() } } }),
    ]);

    return {
      today: {
        ticketsSold: ticketsSoldToday,
        ticketsRedeemed: ticketsRedeemedToday,
        ticketRevenue: Number(ticketRevenueToday),
        bookings: bookingsToday,
        rentalOrders: rentalOrdersToday,
        visitors: ticketsRedeemedToday,
      },
      revenue: {
        today: Number(revenueToday),
        week: Number(revenueWeek),
        month: Number(revenueMonth),
      },
      slope: {
        total: slopeStats[0],
        open: slopeStats[1],
      },
      member: {
        total: memberTotal,
        active: memberActive,
        newToday: membersNewToday,
      },
    };
  }

  async getTicketSalesTrend(days = 7): Promise<{ date: string; sold: number; revenue: number }[]> {
    const startDate = dayjs().subtract(days - 1, 'day').startOf('day');
    const tickets = await Ticket.findAll({
      where: {
        paidAt: { [Op.gte]: startDate.toDate() },
        status: { [Op.ne]: 'refunded' },
      },
      attributes: [
        [fn('DATE', col('paid_at')), 'date'],
        [fn('COUNT', col('id')), 'sold'],
        [fn('SUM', col('actual_price')), 'revenue'],
      ],
      group: ['date'],
      order: [[literal('date'), 'ASC']],
      raw: true,
    });

    const result: { date: string; sold: number; revenue: number }[] = [];
    for (let i = 0; i < days; i++) {
      const d = dayjs().subtract(days - 1 - i, 'day').format('YYYY-MM-DD');
      const found = (tickets as any[]).find((t: any) => t.date === d);
      result.push({
        date: d,
        sold: found ? Number(found.sold) : 0,
        revenue: found ? Number(found.revenue) : 0,
      });
    }
    return result;
  }

  async getCoachUtilization(days = 7): Promise<{ coachId: string; coachName: string; utilization: number; totalHours: number; bookedHours: number }[]> {
    const startDate = dayjs().subtract(days - 1, 'day').format('YYYY-MM-DD');
    const endDate = dayjs().format('YYYY-MM-DD');

    const coaches = await Coach.findAll({ where: { status: 'active' } });
    const result = [];

    for (const coach of coaches) {
      const bookings = await CourseBooking.findAll({
        where: {
          coachId: coach.id,
          date: { [Op.between]: [startDate, endDate] },
          status: { [Op.in]: ['confirmed', 'completed'] },
        },
      });

      let bookedHours = 0;
      for (const b of bookings) {
        const [sh, sm] = b.startTime.split(':').map(Number);
        const [eh, em] = b.endTime.split(':').map(Number);
        bookedHours += (eh * 60 + em - sh * 60 - sm) / 60;
      }

      const totalHours = days * 8;
      result.push({
        coachId: coach.id,
        coachName: coach.name,
        utilization: totalHours > 0 ? Math.round((bookedHours / totalHours) * 100) : 0,
        totalHours,
        bookedHours: Math.round(bookedHours * 10) / 10,
      });
    }

    return result.sort((a, b) => b.utilization - a.utilization);
  }

  async getSlopeHeatmap(): Promise<{ slopeId: string; slopeName: string; code: string; heatLevel: number; visitorCount: number }[]> {
    const Slope = (await import('@modules/slope/models/Slope')).default;
    const slopes = await Slope.findAll({ where: { isOpen: true } });
    const redis = await getRedisClient();

    const result = [];
    for (const slope of slopes) {
      const count = parseInt(await redis.get(`slope:visitors:${slope.id}`) || '0', 10);
      const maxCapacity = Math.floor(slope.length / 50);
      const heatLevel = maxCapacity > 0 ? Math.min(100, Math.round((count / maxCapacity) * 100)) : 0;
      result.push({
        slopeId: slope.id,
        slopeName: slope.name,
        code: slope.code,
        heatLevel,
        visitorCount: count,
      });
    }

    return result.sort((a, b) => b.heatLevel - a.heatLevel);
  }

  async getRevenueBreakdown(): Promise<{ category: string; revenue: number; percentage: number }[]> {
    const [ticketRevenue, rentalRevenue, coachingRevenue] = await Promise.all([
      Ticket.sum('actualPrice', { where: { status: { [Op.ne]: 'refunded' } } }) || 0,
      RentalOrder.sum('actualPaid', { where: { status: { [Op.in]: ['picked_up', 'returned'] } } }) || 0,
      CourseBooking.sum('actualPrice', { where: { status: { [Op.in]: ['confirmed', 'completed'] } } }) || 0,
    ]);

    const total = Number(ticketRevenue) + Number(rentalRevenue) + Number(coachingRevenue);

    return [
      { category: '雪票收入', revenue: Number(ticketRevenue), percentage: total > 0 ? Math.round((Number(ticketRevenue) / total) * 100) : 0 },
      { category: '租赁收入', revenue: Number(rentalRevenue), percentage: total > 0 ? Math.round((Number(rentalRevenue) / total) * 100) : 0 },
      { category: '教练课程', revenue: Number(coachingRevenue), percentage: total > 0 ? Math.round((Number(coachingRevenue) / total) * 100) : 0 },
    ];
  }
}

export default new AnalyticsService();
