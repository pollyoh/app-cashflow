import { z } from 'zod';

export const categoryTypeSchema = z.enum(['income', 'expenditure', 'savings', 'investment']);

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  type: categoryTypeSchema,
  sourceNode: z.string().min(1).max(100),
  targetNode: z.string().min(1).max(100),
});

export const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: categoryTypeSchema.optional(),
  sourceNode: z.string().min(1).max(100).optional(),
  targetNode: z.string().min(1).max(100).optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
