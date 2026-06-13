import { z } from 'zod';

export const createCoachSchema = z.object({
  userId: z.string().uuid(),
  name: z.string().min(1).max(50),
  avatar: z.string().max(255).optional(),
  phone: z.string().min(1).max(20),
  level: z.enum(['L1', 'L2', 'L3', 'L4']),
  specialties: z.array(z.string()).default([]),
  bio: z.string().optional(),
  certifications: z.array(z.string()).optional(),
  hourlyRate: z.number().positive(),
  hireDate: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }),
  status: z.enum(['active', 'inactive', 'on_leave']).optional(),
});

export const updateCoachSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  avatar: z.string().max(255).optional().nullable(),
  phone: z.string().min(1).max(20).optional(),
  level: z.enum(['L1', 'L2', 'L3', 'L4']).optional(),
  specialties: z.array(z.string()).optional(),
  bio: z.string().optional().nullable(),
  certifications: z.array(z.string()).optional(),
  hourlyRate: z.number().positive().optional(),
  status: z.enum(['active', 'inactive', 'on_leave']).optional(),
});

export const createScheduleSchema = z.object({
  coachId: z.string().uuid(),
  date: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format HH:mm'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format HH:mm'),
  isAvailable: z.boolean().default(true),
  isRecurring: z.boolean().default(false),
  recurringPattern: z.string().max(50).optional(),
  note: z.string().max(500).optional(),
});

export const createBookingSchema = z.object({
  coachId: z.string().uuid(),
  memberId: z.string().uuid().optional(),
  customerName: z.string().min(1).max(50),
  customerPhone: z.string().min(1).max(20),
  courseType: z.enum(['beginner', 'intermediate', 'advanced', 'private']),
  date: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format HH:mm'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format HH:mm'),
  participants: z.number().int().min(1).max(10).default(1),
  note: z.string().max(500).optional(),
});

export const listCoachesSchema = z.object({
  level: z.enum(['L1', 'L2', 'L3', 'L4']).optional(),
  status: z.enum(['active', 'inactive', 'on_leave']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const listBookingsSchema = z.object({
  coachId: z.string().uuid().optional(),
  memberId: z.string().uuid().optional(),
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']).optional(),
  startDate: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }).optional(),
  endDate: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date' }).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  feedback: z.string().max(2000).optional(),
});
