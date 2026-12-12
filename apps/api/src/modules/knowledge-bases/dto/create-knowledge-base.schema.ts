import { z } from 'zod';

export const createKnowledgeBasesSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional(),
});

export type CreateKnowledgeBasesDto = z.infer<typeof createKnowledgeBasesSchema>;

export const updateKnowledgeBasesSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(500).optional(),
});

export type UpdateKnowledgeBasesDto = z.infer<typeof updateKnowledgeBasesSchema>;
