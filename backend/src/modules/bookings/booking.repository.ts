import { PrismaClient } from '@prisma/client';
import { BookingInput, CancelBookingInput } from './booking.schema';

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
    const booking = await tx.booking.findUnique({
      where: { id: input.bookingId },
      include: { event: true }
    });

    if (!booking) throw new Error('Booking not found');
    if (booking.userId !== userId) throw new Error('Unauthorized cancellation');
    if (booking.status === 'CANCELLED') throw new Error('Booking already cancelled');
    if (booking.event.dateTime <= new Date()) throw new Error('Event has started');

    // Use row lock to prevent concurrent cancellation
    const updatedBooking = await tx.booking.update({
      where: { id: input.bookingId, status: 'CONFIRMED' },
      data: { status: 'CANCELLED', cancelledAt: new Date() }
    });

    if (!updatedBooking) {
      throw new Error('Booking already cancelled');
    }

    // Restore seats only if booking was successfully marked as cancelled
    await tx.event.update({
      where: { id: booking.eventId },
      data: { availableSeats: { increment: booking.tickets } }
    });

    return updatedBooking;
  });
};