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
    expect(response.body).toHaveProperty('id');
    expect(response.body.email).toBe('john@example.com');
    expect(response.body).not.toHaveProperty('passwordHash');
  });

  it('should fail with missing fields', async () => {
    const response = await request(app).post('/api/auth/register').send({});
    expect(response.status).toBe(400);
  });

  it('should reject duplicate email', async () => {
    const user = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
    };
    await request(app).post('/api/auth/register').send(user);
    const response = await request(app).post('/api/auth/register').send(user);
    expect(response.status).toBe(409);
  });
});
