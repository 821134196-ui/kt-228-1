import { Op } from 'sequelize';
import Slope from './models/Slope';
import { AppError } from '@shared';
import { SlopeDifficulty, SlopeStatus } from '@shared/types';

export class SlopeService {
  async create(data: Partial<Slope>): Promise<Slope> {
    return Slope.create(data);
  }

  async update(id: string, data: Partial<Slope>): Promise<Slope> {
    const slope = await Slope.findByPk(id);
    if (!slope) {
      throw new AppError('Slope not found', 404);
    }
    const updateData = { ...data, statusUpdatedAt: new Date() };
    if (data.status !== undefined) {
      updateData.isOpen = data.status === 'open';
    }
    await slope.update(updateData);
    return slope;
  }

  async getById(id: string): Promise<Slope> {
    const slope = await Slope.findByPk(id);
    if (!slope) {
      throw new AppError('Slope not found', 404);
    }
    return slope;
  }

  async getByCode(code: string): Promise<Slope> {
    const slope = await Slope.findOne({ where: { code } });
    if (!slope) {
      throw new AppError('Slope not found', 404);
    }
    return slope;
  }

  async list(params: {
    difficulty?: SlopeDifficulty;
    status?: SlopeStatus;
    isOpen?: boolean;
  }): Promise<Slope[]> {
    const where: Record<string, unknown> = {};
    if (params.difficulty) where.difficulty = params.difficulty;
    if (params.status) where.status = params.status;
    if (params.isOpen !== undefined) where.isOpen = params.isOpen;

    return Slope.findAll({
      where,
      order: [['sortOrder', 'ASC'], ['name', 'ASC']],
    });
  }

  async updateCondition(id: string, conditionData: {
    snowCondition?: string;
    snowDepth?: number;
    temperature?: number;
    groomed?: boolean;
  }): Promise<Slope> {
    const slope = await this.getById(id);
    await slope.update({ ...conditionData, lastCheckedAt: new Date() });
    return slope;
  }

  async setWarning(id: string, warningMessage: string): Promise<Slope> {
    const slope = await this.getById(id);
    await slope.update({
      status: 'warning',
      isOpen: false,
      warningMessage,
      statusUpdatedAt: new Date(),
    });
    return slope;
  }

  async close(id: string, reason?: string): Promise<Slope> {
    const slope = await this.getById(id);
    await slope.update({
      status: 'closed',
      isOpen: false,
      warningMessage: reason,
      statusUpdatedAt: new Date(),
    });
    return slope;
  }

  async open(id: string): Promise<Slope> {
    const slope = await this.getById(id);
    await slope.update({
      status: 'open',
      isOpen: true,
      warningMessage: null,
      statusUpdatedAt: new Date(),
    });
    return slope;
  }

  async getOpenCount(): Promise<{ total: number; open: number; closed: number; maintenance: number; warning: number }> {
    const [total, open, closed, maintenance, warning] = await Promise.all([
      Slope.count(),
      Slope.count({ where: { status: 'open' } }),
      Slope.count({ where: { status: 'closed' } }),
      Slope.count({ where: { status: 'maintenance' } }),
      Slope.count({ where: { status: 'warning' } }),
    ]);
    return { total, open, closed, maintenance, warning };
  }

  async delete(id: string): Promise<void> {
    const slope = await this.getById(id);
    await slope.destroy();
  }
}

export default new SlopeService();
