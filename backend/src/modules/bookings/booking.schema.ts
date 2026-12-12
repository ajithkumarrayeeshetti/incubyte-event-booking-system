import { z } from 'zod';

export const bookingSchema = z.object({
  tickets: z.number()
    .int('Tickets must be an integer')
    .min(1, 'At least 1 ticket is required')
    .max(10, 'Cannot book more than 10 tickets at once'),
});

export type BookingInput = z.infer<typeof bookingSchema>;
