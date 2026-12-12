import { z } from 'zod';

export const askSchema = z.object({
  query: z.string().trim().min(3).max(1000),
  topK: z.number().int().min(1).max(10).default(5),
  conversationId: z.string().uuid().optional(),
});

export type AskDto = z.infer<typeof askSchema>;