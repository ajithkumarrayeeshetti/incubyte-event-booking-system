import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { createEventSchema, searchEventSchema } from './event.schema';
import { createEvent as repoCreate, getEvents as repoGet, searchEvents as repoSearch, updateEvent as repoUpdate, deleteEvent as repoDelete, addSeats as repoAddSeats } from './event.repository';

export const createEvent = async (req: Request, res: Response) => {
  const result = createEventSchema.safeParse(req.body);
  if (!result.success) {
    const issues = result.error.issues || (result.error as ZodError).errors || [];
    return res.status(400).json({ error: issues.map((e) => e.message) });
  }

  try {
    const event = await repoCreate(result.data);
    return res.status(201).json(event);
  } catch (e: unknown) {
    if (e instanceof Error && e.message === 'Event code already exists') {
      return res.status(409).json({ error: e.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const getEvents = async (_req: Request, res: Response) => {
  try {
    const events = await repoGet();
    return res.status(200).json({ data: events });
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const searchEvents = async (req: Request, res: Response) => {
  const result = searchEventSchema.safeParse(req.query);
  if (!result.success) {
    const issues = result.error.issues || (result.error as ZodError).errors || [];
    return res.status(400).json({ error: issues.map((e) => e.message) });
  }

  try {
    const events = await repoSearch(result.data);
    return res.status(200).json({ data: events });
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  try {
    const event = await repoUpdate(req.params.id, req.body);
    return res.status(200).json(event);
  } catch (e: unknown) {
    if (e && typeof e === 'object' && 'code' in e && e.code === 'P2025') {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  try {
    await repoDelete(req.params.id);
    return res.status(204).send();
  } catch (e: unknown) {
    if (e && typeof e === 'object' && 'code' in e && e.code === 'P2025') {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const addSeats = async (req: Request, res: Response) => {
  const seats = Number(req.body.seats);
  if (!Number.isInteger(seats) || seats <= 0) {
    return res.status(400).json({ error: 'Invalid seat quantity' });
  }
  try {
    const event = await repoAddSeats(req.params.id, seats);
    return res.status(200).json(event);
  } catch (e: unknown) {
    if (e && typeof e === 'object' && 'code' in e && e.code === 'P2025') {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};
