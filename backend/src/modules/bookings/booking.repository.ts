import { PrismaClient } from '@prisma/client';
import { BookingInput } from './booking.schema';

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
