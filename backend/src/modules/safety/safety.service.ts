import SafetyAcknowledgement from './models/SafetyAcknowledgement';
import RescueRecord from './models/RescueRecord';
import { AppError, generateOrderNo, calculatePagination, hashString } from '@shared';
import { PaginationResult } from '@shared/types';

const SAFETY_DOC_VERSION = 'v1.0';
const SAFETY_DOC_CONTENT = `
滑雪安全须知：
1. 请根据自身水平选择合适的雪道
2. 佩戴头盔等安全护具
3. 遵守雪道标识和工作人员指引
4. 注意控制滑行速度，保持安全距离
5. 遇紧急情况请拨打救援电话
`;

export class SafetyService {
  getSafetyNotice(): { version: string; content: string } {
    return { version: SAFETY_DOC_VERSION, content: SAFETY_DOC_CONTENT };
  }

  async acknowledge(params: {
    memberId?: string;
    visitorName?: string;
    visitorPhone?: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<SafetyAcknowledgement> {
    return SafetyAcknowledgement.create({
      ...params,
      version: SAFETY_DOC_VERSION,
      contentHash: hashString(SAFETY_DOC_CONTENT),
    });
  }

  async hasAcknowledged(memberId: string, version?: string): Promise<boolean> {
    const count = await SafetyAcknowledgement.count({
      where: {
        memberId,
        version: version || SAFETY_DOC_VERSION,
      },
    });
    return count > 0;
  }

  async createRescueRecord(data: Partial<RescueRecord>): Promise<RescueRecord> {
    return RescueRecord.create({
      ...data,
      incidentNo: generateOrderNo('INC'),
    });
  }

  async updateRescueRecord(id: string, data: Partial<RescueRecord>): Promise<RescueRecord> {
    const record = await RescueRecord.findByPk(id);
    if (!record) throw new AppError('Rescue record not found', 404);
    await record.update(data);
    return record;
  }

  async getRescueRecord(id: string): Promise<RescueRecord> {
    const record = await RescueRecord.findByPk(id);
    if (!record) throw new AppError('Rescue record not found', 404);
    return record;
  }

  async listRescueRecords(params: {
    status?: string;
    severity?: string;
    startDate?: string;
    endDate?: string;
    page: number;
    pageSize: number;
  }): Promise<PaginationResult<RescueRecord>> {
    const { status, severity, startDate, endDate, page, pageSize } = params;
    const { offset, limit } = calculatePagination(page, pageSize);
    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (severity) where.severity = severity;
    if (startDate && endDate) {
      (where as any).reportedAt = { between: [startDate, endDate] };
    }

    const { count, rows } = await RescueRecord.findAndCountAll({
      where,
      offset,
      limit,
      order: [['reportedAt', 'DESC']],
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

export default new SafetyService();
