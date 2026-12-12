import { z } from 'zod';

export const searchEventSchema = z.object({
  name: z.string().optional(),
  venue: z.string().optional(),
  category: z.string().optional(),
  startDate: z.string().datetime().optional().transform(v => v ? new Date(v) : undefined),
  endDate: z.string().datetime().optional().transform(v => v ? new Date(v) : undefined),
  minPrice: z.preprocess((v) => Number(v), z.number().nonnegative().optional()),
  maxPrice: z.preprocess((v) => Number(v), z.number().nonnegative().optional()),
}).refine(data => {
  if (data.startDate && data.endDate && data.startDate > data.endDate) return false;
  if (data.minPrice !== undefined && data.maxPrice !== undefined && data.minPrice > data.maxPrice) return false;
  return true;
}, { message: "Invalid range parameters" });

export type SearchEventInput = z.infer<typeof searchEventSchema>;
