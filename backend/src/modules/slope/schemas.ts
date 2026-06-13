import { z } from 'zod';

export const createSlopeSchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  length: z.number().int().positive(),
  elevation: z.number().int().positive(),
  description: z.string().optional(),
  status: z.enum(['open', 'closed', 'maintenance', 'warning']).optional(),
  snowCondition: z.string().max(50).optional(),
  snowDepth: z.number().int().min(0).optional(),
  temperature: z.number().optional(),
  groomed: z.boolean().optional(),
  hasLift: z.boolean().optional(),
  warningMessage: z.string().max(500).optional(),
  sortOrder: z.number().int().optional(),
});

export const updateSlopeSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional(),
  length: z.number().int().positive().optional(),
  elevation: z.number().int().positive().optional(),
  description: z.string().optional().nullable(),
  status: z.enum(['open', 'closed', 'maintenance', 'warning']).optional(),
  snowCondition: z.string().max(50).optional(),
  snowDepth: z.number().int().min(0).optional(),
  temperature: z.number().optional(),
  groomed: z.boolean().optional(),
  hasLift: z.boolean().optional(),
  warningMessage: z.string().max(500).optional().nullable(),
  isOpen: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export const listSlopesSchema = z.object({
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional(),
  status: z.enum(['open', 'closed', 'maintenance', 'warning']).optional(),
  isOpen: z.coerce.boolean().optional(),
});
