import { z } from 'zod';

export const createEventSchema = z.object({
  eventCode: z.string()
    .min(1, 'Event code is required')
    .max(50, 'Event code too long')
    .trim(),
  name: z.string()
    .min(1, 'Event name is required')
    .max(200, 'Event name too long')
    .trim(),
  venue: z.string()
    .min(1, 'Venue is required')
    .max(200, 'Event name too long')
    .trim(),
  category: z.string()
    .min(1, 'Category is required')
    .max(100, 'Category too long')
    .trim(),
  eventDate: z.date(),
  ticketPrice: z.number()
    .min(0, 'Ticket price must be non-negative')
    .finite()
    .transform((v) => v * 100), // Convert to cents
  availableSeats: z.number()
    .int('Seats must be an integer')
    .min(0, 'Seats must be non-negative')
    .max(1000000, 'Too many seats'),
});

export const searchEventSchema = z.object({
  name: z.string().optional(),
  venue: z.string().optional(),
  category: z.string().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type SearchEventInput = z.infer<typeof searchEventSchema>;
export type EventResponse = {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: string;
  eventDate: Date;
  ticketPrice: number;
  availableSeats: number;
  totalSeats: number;
  createdAt: Date;
  updatedAt: Date;
};
