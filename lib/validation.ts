import { z } from 'zod';
export const searchPayload = z.object({
  query: z.string().max(1200),
  mode: z.enum(['AND', 'OR']),
  filters: z.object({
    from: z.union([z.iso.date(), z.literal('')]),
    to: z.union([z.iso.date(), z.literal('')]),
    country: z.string().max(140),
    speaker: z.string().max(140),
    agenda: z.string().max(220),
    symbol: z.string().max(100),
  }),
  page: z.number().int().min(1).max(10000),
});
