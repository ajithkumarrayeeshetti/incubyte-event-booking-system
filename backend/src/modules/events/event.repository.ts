import { PrismaClient } from '@prisma/client';
import { CreateEventInput, EventResponse, SearchEventInput } from './event.schema';

const prisma = new PrismaClient();

export const updateEvent = async (id: string, input: Partial<CreateEventInput>): Promise<EventResponse> => {
  const event = await prisma.event.update({
    where: { id },
    data: {
      name: input.name,
      venue: input.venue,
      category: input.category,
      dateTime: input.eventDate,
      ticketPrice: input.ticketPrice,
    },
  });
  return { ...event, eventDate: event.dateTime, ticketPrice: Number(event.ticketPrice) };
};

export const deleteEvent = async (id: string): Promise<void> => {
  await prisma.event.delete({ where: { id } });
};

export const addSeats = async (id: string, seats: number): Promise<EventResponse> => {
  const event = await prisma.event.update({
    where: { id },
    data: {
      availableSeats: { increment: seats },
      totalSeats: { increment: seats },
    },
  });
  return { ...event, eventDate: event.dateTime, ticketPrice: Number(event.ticketPrice) };
};
