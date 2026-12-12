import { Request, Response } from 'express';
import { bookingSchema } from './booking.schema';
import { createBooking, getBookingsByUser } from './booking.repository';
import { AuthRequest } from '../../middleware/auth.middleware';

export const bookEvent = async (req: AuthRequest, res: Response) => {
  const result = bookingSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error.errors.map(e => e.message) });
  }

  try {
    const booking = await createBooking(req.user!.userId, req.params.id, result.data);
    return res.status(201).json({ data: booking });
  } catch (e: any) {
    if (e.message === 'Event not found') return res.status(404).json({ error: e.message });
    if (['Insufficient seats', 'Event already started', 'Event is deleted'].includes(e.message)) {
      return res.status(409).json({ error: e.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMyBookings = async (req: AuthRequest, res: Response) => {
  try {
    const bookings = await getBookingsByUser(req.user!.userId);
    return res.status(200).json({ data: bookings });
  } catch (e: any) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};
