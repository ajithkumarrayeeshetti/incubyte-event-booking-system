import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authRoutes } from '../modules/auth/auth.routes';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

// Test routes for RBAC
app.get('/api/admin', authenticate, authorize(['ADMIN']), (req, res) => res.status(200).json({ message: 'Welcome Admin' }));
app.get('/api/user', authenticate, authorize(['USER', 'ADMIN']), (req, res) => res.status(200).json({ message: 'Welcome User' }));

describe('RBAC Middleware', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should deny unauthenticated requests', async () => {
    const response = await request(app).get('/api/admin');
    expect(response.status).toBe(401);
  });
});
