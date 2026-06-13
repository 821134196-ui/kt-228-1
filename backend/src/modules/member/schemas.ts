import { z } from 'zod';

export const createMemberSchema = z.object({
  userId: z.string().uuid(),
  name: z.string().min(1).max(50),
  phone: z.string().min(1).max(20),
  email: z.string().email().optional(),
  avatar: z.string().max(255).optional(),
  idNumber: z.string().max(30).optional(),
  emergencyContact: z.string().max(50).optional(),
  emergencyPhone: z.string().max(20).optional(),
});

export const updateMemberSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  phone: z.string().min(1).max(20).optional(),
  email: z.string().email().optional().nullable(),
  avatar: z.string().max(255).optional().nullable(),
  idNumber: z.string().max(30).optional().nullable(),
  emergencyContact: z.string().max(50).optional().nullable(),
  emergencyPhone: z.string().max(20).optional().nullable(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
});

export const rechargeSchema = z.object({
  amount: z.number().positive(),
  paymentMethod: z.string().optional(),
});

export const adjustPointsSchema = z.object({
  points: z.number().int(),
  description: z.string().min(1).max(500),
});

export const acknowledgeSafetySchema = z.object({
  version: z.string().optional(),
});

export const listMembersSchema = z.object({
  level: z.enum(['bronze', 'silver', 'gold', 'platinum', 'diamond']).optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  keyword: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
