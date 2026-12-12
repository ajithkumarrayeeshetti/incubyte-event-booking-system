import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authRoutes } from '../modules/auth/auth.routes';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

describe('POST /api/auth/register', () => {
  beforeEach(async () => {
    // Only clean User table to avoid foreign key issues if any
    await prisma.user.deleteMany();
  });

  it('should register a new user successfully', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123!',
      });
    expect(response.status).toBe(201);
  });

  // ... (rest of tests)
});
