import { z } from 'zod';

export const searchSchema = z.object({
  query: z.string().trim().min(1).max(1000),
  topK: z.number().int().min(1).max(10).default(5),
});

export type SearchDto = z.infer<typeof searchSchema>;