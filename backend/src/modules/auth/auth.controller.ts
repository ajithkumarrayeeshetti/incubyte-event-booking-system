import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { registerSchema, loginSchema } from './auth.schema';
import { registerUser, loginUser } from './auth.service';

export const register = async (req: Request, res: Response) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    const issues = result.error.issues || (result.error as ZodError).errors || [];
    return res.status(400).json({ error: issues.map((e) => e.message) });
  }

  try {
    const user = await registerUser(result.data);
    return res.status(201).json(user);
  } catch (e: unknown) {
    if (e instanceof Error && e.message === 'Email already registered') {
      return res.status(409).json({ error: e.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    const issues = result.error.issues || (result.error as ZodError).errors || [];
    return res.status(400).json({ error: issues.map((e) => e.message) });
  }

  try {
    const data = await loginUser(result.data);
    return res.status(200).json(data);
  } catch (e: unknown) {
    if (e instanceof Error && e.message === 'Invalid credentials') {
      return res.status(401).json({ error: e.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};
