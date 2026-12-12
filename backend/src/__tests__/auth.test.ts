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
  });

  it('should fail with missing name', async () => {
    const response = await request(app).post('/api/auth/register').send({
      email: 'john@example.com',
      password: 'Password123!',
    });
    expect(response.status).toBe(400);
  });

  it('should fail with invalid email format', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'invalid-email',
      password: 'Password123!',
    });
    expect(response.status).toBe(400);
  });

  it('should fail with weak password', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: '123',
    });
    expect(response.status).toBe(400);
  });

  it('should reject duplicate email (case-insensitive)', async () => {
    const user = {
      name: 'John Doe',
      email: 'JOHN@example.com',
      password: 'Password123!',
    };
    await request(app).post('/api/auth/register').send(user);
    const response = await request(app).post('/api/auth/register').send({
      ...user,
      email: 'john@example.com',
    });
    expect(response.status).toBe(409);
  });
});
