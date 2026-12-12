import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authRoutes } from '../modules/auth/auth.routes';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany(); await prisma.event.deleteMany(); await prisma.user.deleteMany();
  });

  it('should login successfully', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'john@example.com',
      password: 'Password123!',
    });
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
    expect(response.body.user.email).toBe('john@example.com');
  }, 10000);

  it('should fail with wrong password', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'john@example.com',
      password: 'WrongPassword',
    });
    expect(response.status).toBe(401);
  }, 10000);
});

