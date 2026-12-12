import { Request, Response } from 'express';
import { CreateEventInput } from './event.schema';
import { createEvent } from './event.repository';

export const createEvent = async (req: Request, res: Response) =>n {
  const result = CreateEventInput.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({ error: result.error.errors.map(e => e.message) });
  }

  try {
    const event = await createEvent(result.data);
    return res.status(201).json(event);
  } catch (e: any) {
    if (e.message === 'Event code already exists') {
      return res.status(409).json({ error: e.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};
