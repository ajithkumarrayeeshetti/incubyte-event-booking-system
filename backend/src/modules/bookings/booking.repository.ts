import { PrismaClient } from '@prisma/client';
import { BookingInput } from './booking.schema';

const prisma = new PrismaClient();

export const createBooking = async (userId: string, eventId: string, input: BookingInput) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Get event and lock the row
    const event = await tx.event.findUnique({
      where: { id: eventId },
    });

    if (!event) throw new Error('Event not found');
    if (event.dateTime < new Date()) throw new Error('Event already started');
    if (event.availableSeats < input.tickets) throw new Error('Insufficient seats');

    // 2. Decrement seats
    await tx.event.update({
      where: { id: eventId },
      data: { availableSeats: { decrement: input.tickets } },
    });

    // 3. Create booking
    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets: input.tickets,
        unitPrice: event.ticketPrice,
        totalPrice: Number(event.ticketPrice) * input.tickets,
        status: 'CONFIRMED',
      },
    });

    return booking;
  });
};
