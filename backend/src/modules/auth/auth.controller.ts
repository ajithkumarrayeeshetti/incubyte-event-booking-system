import { Request, Response } from 'express';
import { registerSchema } from './auth.schema';
import { registerUser } from './auth.service';

export const register = async (req: Request, res: Response) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ errors: result.error.errors.map(e => e.message) });
  }

  try {
    const user = await registerUser(result.data);
    return res.status(201).json(user);
  } catch (e: any) {
    if (e.message === 'Email already registered') {
      return res.status(409).json({ error: e.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};
