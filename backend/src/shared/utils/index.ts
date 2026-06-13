import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import crypto from 'crypto';

export function generateId(): string {
  return uuidv4();
}

export function generateOrderNo(prefix = 'ORD'): string {
  const timestamp = dayjs().format('YYYYMMDDHHmmss');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${prefix}${timestamp}${random}`;
}

export function generateTicketCode(): string {
  return crypto.randomBytes(8).toString('hex').toUpperCase();
}

export function formatDate(date: Date | string, format = 'YYYY-MM-DD HH:mm:ss'): string {
  return dayjs(date).format(format);
}

export function isToday(date: Date | string): boolean {
  return dayjs(date).isSame(dayjs(), 'day');
}

export function getTodayRange(): { start: Date; end: Date } {
  const start = dayjs().startOf('day').toDate();
  const end = dayjs().endOf('day').toDate();
  return { start, end };
}

export function calculatePagination(page: number, pageSize: number): { offset: number; limit: number } {
  const offset = (Math.max(1, page) - 1) * Math.max(1, pageSize);
  const limit = Math.min(100, Math.max(1, pageSize));
  return { offset, limit };
}

export function hashString(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}
