import { Response } from 'express';
import { ZodError } from 'zod';
import { bookingSchema, cancelBookingSchema } from './booking.schema';
import { createBooking, getBookingsByUser, cancelBooking as repoCancel } from './booking.repository';
import { AuthRequest } from '../../middleware/auth.middleware';

export const bookEvent = async (req: AuthRequest, res: Response) => {
  const result = bookingSchema.safeParse(req.body);
  if (!result.success) {
    const issues = result.error.issues || (result.error as ZodError).errors || [];
    return res.status(400).json({ error: issues.map((e) => e.message) });
  }

  try {
    const booking = await createBooking(req.user!.userId, req.params.id, result.data);
    return res.status(201).json({ data: booking });
  } catch (e: unknown) {
    if (e instanceof Error && e.message === 'Event not found') return res.status(404).json({ error: e.message });
    if (e instanceof Error && ['Insufficient seats', 'Event already started', 'Event is deleted'].includes(e.message)) {
      return res.status(409).json({ error: e.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMyBookings = async (_req: AuthRequest, res: Response) => {
  try {
    const bookings = await getBookingsByUser(_req.user!.userId);
    return res.status(200).json({ data: bookings });
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const cancelBooking = async (req: AuthRequest, res: Response) => {
  const result = cancelBookingSchema.safeParse({ bookingId: req.params.id });
  if (!result.success) {
    const issues = result.error.issues || (result.error as ZodError).errors || [];
    return res.status(400).json({ error: issues.map((e) => e.message) });
  }

  try {
    const booking = await repoCancel(req.user!.userId, result.data);
    return res.status(200).json({ data: booking });
  } catch (e: unknown) {
    if (e instanceof Error && e.message === 'Booking not found') return res.status(404).json({ error: e.message });
    if (e instanceof Error && e.message === 'Unauthorized cancellation') return res.status(403).json({ error: e.message });
    if (e instanceof Error && e.message === 'Booking already cancelled') return res.status(409).json({ error: e.message });
    if (e instanceof Error && e.message === 'Event has started') return res.status(409).json({ error: e.message });
    return res.status(500).json({ error: 'Internal server error' });
  }
};