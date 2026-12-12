import { PrismaClient } from '@prisma/client';
import { CreateEventInput } from './event.schema';

const prisma = new PrismaClient();

export const createEvent = async (input: CreateEventInput) => {
  // Check if eventCode already exists
  const existing = await prisma.event.findUnique({
    where: { code: input.eventCode },
  });

  if (existing) {
    throw new Error('Event code already exists');
  }

  const totalSeats = input.availableSeats;
  const event = await prisma.event.create({
    data: {
      code: input.eventCode,
      name: input.name,
      venue: input.venue,
      category: input.category,
      eventDate: input.eventDate,
      ticketPrice: input.ticketPrice,
      availableSeats: input.availableSeats,
      totalSeats,
    },
  });

  return {
    id: event.id,
    eventCode: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    eventDate: event.eventDate,
    ticketPrice: event.ticketPrice,
    availableSeats: event.availableSeats,
    totalSeats: event.totalSeats,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
};

export const getEvent = async (id: string) => {
  const event = await prisma.event.findUnique({
    where: { id },
  });

  if (!event) {
    throw new Error('Event not found');
  }

  return {
    id: event.id,
    eventCode: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    eventDate: event.eventDate,
    ticketPrice: event.ticketPrice,
    availableSeats: event.availableSeats,
    totalSeats: event.totalSeats,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
};
