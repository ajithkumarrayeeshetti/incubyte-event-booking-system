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
    .max(200, 'Venue too long')
    .trim(),
  category: z.string()
    .min(1, 'Category is required')
    .max(100, 'Category too long')
    .trim(),
  eventDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\\+\\d{4}|Z)$/,
      'Invalid date format. Use YYYY-MM-DDTHH:mm:ss+ZZZZ or YYYY-MM-DDTHH:mm:ssZ')
    .transform((val) => new Date(val)),
  ticketPrice: z.number()
    .min(0, 'Ticket price must be non-negative')
    .finite()
    .transform((v) => v * 100), // Convert to cents
  availableSeats: z.number()
    .int('Seats must be an integer')
    .min(0, 'Seats must be non-negative')
    .max(1000000, 'Too many seats'),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type EventResponse = {
  id: string;
  eventCode: string;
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
