import { z } from 'zod';

export const bookingSchema = z.object({
  tickets: z.coerce.number().int().min(1)
});

export type BookingInput = z.infer<typeof bookingSchema>;

export const cancelBookingSchema = z.object({
  bookingId: z.string().uuid()
});

export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;