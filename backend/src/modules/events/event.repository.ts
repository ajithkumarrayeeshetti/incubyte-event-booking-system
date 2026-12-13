import { PrismaClient } from '@prisma/client';
import type { CreateEventInput, EventResponse, SearchEventInput } from './event.schema.js';

const prisma = new PrismaClient();

export const createEvent = async (input: CreateEventInput): Promise<EventResponse> => {
  const existing = await prisma.event.findUnique({
    where: { code: input.code },
  });

  if (existing) {
    throw new Error('Event code already exists');
  }

  const totalSeats = input.availableSeats;
  const event = await prisma.event.create({
    data: {
      code: input.code,
      name: input.name,
      venue: input.venue,
      category: input.category,
      dateTime: input.eventDate,
      ticketPrice: input.ticketPrice,
      availableSeats: input.availableSeats,
      totalSeats,
    },
  });

  return {
    id: event.id,
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    eventDate: event.dateTime,
    ticketPrice: Number(event.ticketPrice),
    availableSeats: event.availableSeats,
    totalSeats: event.totalSeats,
  };
};

export const getEvents = async (): Promise<EventResponse[]> => {
  const events = await prisma.event.findMany({
    orderBy: { dateTime: 'asc' },
  });

  return events.map(event => ({
    id: event.id,
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    eventDate: event.dateTime,
    ticketPrice: Number(event.ticketPrice),
    availableSeats: event.availableSeats,
    totalSeats: event.totalSeats,
  }));
};

export const updateEvent = async (id: string, input: Partial<CreateEventInput>): Promise<EventResponse> => {
  const event = await prisma.event.update({
    where: { id },
    data: {
      name: input.name,
      venue: input.venue,
      category: input.category,
      dateTime: input.eventDate ? new Date(input.eventDate) : undefined,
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

export const searchEvents = async (input: SearchEventInput): Promise<EventResponse[]> => {
  const where: {
    dateTime: { gt: Date };
    name?: { contains: string; mode: 'insensitive' };
    venue?: { contains: string; mode: 'insensitive' };
    category?: { equals: string; mode: 'insensitive' };
    ticketPrice?: { gte?: number; lte?: number };
  } = {
    dateTime: { gt: new Date() }
  };

  if (input.name) where.name = { contains: input.name, mode: 'insensitive' };
  if (input.venue) where.venue = { contains: input.venue, mode: 'insensitive' };
  if (input.category) where.category = { equals: input.category, mode: 'insensitive' };
  if (input.minPrice !== undefined || input.maxPrice !== undefined) {
    where.ticketPrice = {};
    if (input.minPrice !== undefined) where.ticketPrice.gte = input.minPrice;
    if (input.maxPrice !== undefined) where.ticketPrice.lte = input.maxPrice;
  }
  if (input.startDate || input.endDate) {
    const current = where.dateTime;
    where.dateTime = { gt: current.gt, ...(input.startDate && { gte: input.startDate }), ...(input.endDate && { lte: input.endDate }) };
  }

  const events = await prisma.event.findMany({
    where,
    orderBy: [{ dateTime: 'asc' }, { id: 'asc' }],
  });

  return events.map(e => ({
    id: e.id,
    code: e.code,
    name: e.name,
    venue: e.venue,
    category: e.category,
    eventDate: e.dateTime,
    ticketPrice: Number(e.ticketPrice),
    availableSeats: e.availableSeats,
    totalSeats: e.totalSeats,
  }));
};
