import { z } from 'zod';

export const createRentalItemSchema = z.object({
  sku: z.string().min(1).max(50),
  name: z.string().min(1).max(100),
  category: z.enum(['ski', 'snowboard', 'boots', 'helmet', 'goggles', 'gloves', 'clothing']),
  brand: z.string().max(50).optional(),
  size: z.string().min(1).max(20),
  sizeLabel: z.string().min(1).max(30),
  gender: z.enum(['male', 'female', 'unisex']).optional(),
  dailyRate: z.number().min(0),
  depositAmount: z.number().min(0),
  status: z.enum(['available', 'rented', 'maintenance', 'damaged']).optional(),
  condition: z.string().max(50).optional(),
  notes: z.string().optional(),
});

export const updateRentalItemSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  category: z.enum(['ski', 'snowboard', 'boots', 'helmet', 'goggles', 'gloves', 'clothing']).optional(),
  brand: z.string().max(50).optional().nullable(),
  size: z.string().min(1).max(20).optional(),
  sizeLabel: z.string().min(1).max(30).optional(),
  gender: z.enum(['male', 'female', 'unisex']).optional().nullable(),
  dailyRate: z.number().min(0).optional(),
  depositAmount: z.number().min(0).optional(),
  status: z.enum(['available', 'rented', 'maintenance', 'damaged']).optional(),
  condition: z.string().max(50).optional(),
  notes: z.string().optional().nullable(),
});

export const createRentalOrderSchema = z.object({
  memberId: z.string().uuid().optional(),
  customerName: z.string().min(1).max(50),
  customerPhone: z.string().min(1).max(20),
  customerIdNumber: z.string().max(30).optional(),
  ticketId: z.string().uuid().optional(),
  rentalStart: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }),
  rentalEnd: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }),
  items: z.array(z.object({
    rentalItemId: z.string().uuid(),
    days: z.number().int().min(1).max(30),
  })).min(1),
  notes: z.string().max(1000).optional(),
});

export const listItemsSchema = z.object({
  category: z.enum(['ski', 'snowboard', 'boots', 'helmet', 'goggles', 'gloves', 'clothing']).optional(),
  status: z.enum(['available', 'rented', 'maintenance', 'damaged']).optional(),
  size: z.string().optional(),
  gender: z.enum(['male', 'female', 'unisex']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

export const listOrdersSchema = z.object({
  memberId: z.string().uuid().optional(),
  status: z.enum(['pending', 'picked_up', 'returned', 'overdue']).optional(),
  startDate: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }).optional(),
  endDate: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const returnItemSchema = z.object({
  conditionOnReturn: z.string().max(200).optional(),
  damageReport: z.string().max(2000).optional(),
  damageFee: z.number().min(0).optional(),
  operatorId: z.string().uuid().optional(),
});
