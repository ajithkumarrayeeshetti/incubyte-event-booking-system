import { PrismaClient } from '@prisma/client';
import type { BookingInput, CancelBookingInput } from './booking.schema.js';

const prisma = new PrismaClient();

export const createBooking = async (userId: string, eventId: string, input: BookingInput) => {
  return await prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({
      where: { id: eventId },
    });

    if (!event) throw new Error('Event not found');
    if (event.dateTime < new Date()) throw new Error('Event already started');
    if (event.availableSeats < input.tickets) throw new Error('Insufficient seats');

    await tx.event.update({
      where: { id: eventId },
      data: { availableSeats: { decrement: input.tickets } },
    });

    return await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets: input.tickets,
        unitPrice: event.ticketPrice,
        totalPrice: Number(event.ticketPrice) * input.tickets,
        status: 'CONFIRMED',
      },
    });
  });
};

export const getBookingsByUser = async (userId: string) => {
  return await prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookedAt: 'desc' },
  });
};

export const cancelBooking = async (userId: string, input: CancelBookingInput) => {
  return await prisma.$transaction(async (tx) => {
    // Perform raw SQL atomic update with row locking to prevent double cancellation race condition
    const updatedBookings = await tx.$queryRaw<Array<{ id: string; userId: string; eventId: string; tickets: number; status: string }>>`
      UPDATE "Booking"
      SET "status" = 'CANCELLED'::"BookingStatus", "cancelledAt" = NOW()
      WHERE "id" = ${input.bookingId} AND "status" = 'CONFIRMED'::"BookingStatus"
      RETURNING *;
    `;

    if (!updatedBookings || updatedBookings.length === 0) {
      // Check why it failed to update
      const existing = await tx.booking.findUnique({
        where: { id: input.bookingId },
        include: { event: true }
      });
      if (!existing) throw new Error('Booking not found');
      if (existing.userId !== userId) throw new Error('Unauthorized cancellation');
      if (existing.status === 'CANCELLED') throw new Error('Booking already cancelled');
      if (existing.event.dateTime <= new Date()) throw new Error('Event has started');
      throw new Error('Booking already cancelled');
    }

    const booking = updatedBookings[0];

    // Check ownership & event date
    const event = await tx.event.findUnique({ where: { id: booking.eventId } });
    if (!event) throw new Error('Event not found');
    if (booking.userId !== userId) throw new Error('Unauthorized cancellation');
    if (event.dateTime <= new Date()) throw new Error('Event has started');

    // Restore seats atomically
    await tx.event.update({
      where: { id: booking.eventId },
      data: { availableSeats: { increment: booking.tickets } }
    });

    return await tx.booking.findUnique({ where: { id: booking.id } });
  });
};