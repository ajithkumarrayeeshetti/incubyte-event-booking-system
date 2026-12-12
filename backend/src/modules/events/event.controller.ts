import { Request, Response } from 'express';
import { createEventSchema, searchEventSchema } from './event.schema';
import { createEvent as repoCreate, getEvents as repoGet, searchEvents as repoSearch } from './event.repository';

export const createEvent = async (req: Request, res: Response) => {
  const result = createEventSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error.errors.map(e => e.message) });
  }

  try {
    const event = await repoCreate(result.data);
    return res.status(201).json(event);
  } catch (e: any) {
    if (e.message === 'Event code already exists') {
      return res.status(409).json({ error: e.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const getEvents = async (req: Request, res: Response) => {
  try {
    const events = await repoGet();
    return res.status(200).json({ data: events });
  } catch (e) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const searchEvents = async (req: Request, res: Response) => {
  const result = searchEventSchema.safeParse(req.query);
  if (!result.success) {
    return res.status(400).json({ error: result.error.errors.map(e => e.message) });
  }

  try {
    const events = await repoSearch(result.data);
    return res.status(200).json({ data: events });
  } catch (e: any) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};
