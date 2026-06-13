import { z } from 'zod';

export const createTicketProductSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['day', 'night', 'season']),
  description: z.string().optional(),
  basePrice: z.number().positive(),
  timeSlotPricing: z.record(z.string(), z.number()).optional(),
  dailyQuota: z.number().int().positive(),
  validFrom: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }),
  validTo: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }),
  insuranceIncluded: z.boolean().optional(),
  insurancePrice: z.number().min(0).optional(),
});

export const updateTicketProductSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional().nullable(),
  basePrice: z.number().positive().optional(),
  timeSlotPricing: z.record(z.string(), z.number()).optional(),
  dailyQuota: z.number().int().positive().optional(),
  validFrom: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }).optional(),
  validTo: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }).optional(),
  insuranceIncluded: z.boolean().optional(),
  insurancePrice: z.number().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const purchaseTicketSchema = z.object({
  ticketProductId: z.string().uuid(),
  memberId: z.string().uuid().optional(),
  holderName: z.string().min(1).max(50),
  holderPhone: z.string().min(1).max(20),
  holderIdNumber: z.string().max(30).optional(),
  useDate: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }),
  timeSlot: z.string().optional(),
  quantity: z.number().int().min(1).max(10).default(1),
  includeInsurance: z.boolean().default(false),
});

export const redeemTicketSchema = z.object({
  ticketCode: z.string().min(1).max(32),
  gateId: z.string().min(1).max(50),
  gateName: z.string().max(100).optional(),
  redemptionType: z.enum(['entry', 'exit', 'reentry']).default('entry'),
  operatorId: z.string().uuid().optional(),
  deviceInfo: z.record(z.unknown()).optional(),
});

export const refundTicketSchema = z.object({
  reason: z.string().min(1).max(500).optional(),
});

export const listTicketsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['pending_payment', 'paid', 'used', 'expired', 'refunded']).optional(),
  memberId: z.string().uuid().optional(),
  startDate: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }).optional(),
  endDate: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }).optional(),
});

export const listProductsSchema = z.object({
  type: z.enum(['day', 'night', 'season']).optional(),
  isActive: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});
