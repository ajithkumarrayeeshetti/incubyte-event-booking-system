import type { Response, NextFunction } from 'express';
import type { AuthRequest } from './auth.middleware.js';

export const authorize = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }
    next();
  };
};
