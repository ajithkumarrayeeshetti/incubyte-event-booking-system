import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());

// Basic User Schema validation (Zod) would be added in later steps.
// For now, testing the framework for the user registration.
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash: 'hashed_password' },
    });
    return res.status(201).json({ id: user.id, email: user.email });
  } catch (e: any) {
    if (e.code === 'P2002') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

describe('POST /api/auth/register', () => {
  it('should fail with missing fields', async () => {
    const response = await request(app).post('/api/auth/register').send({});
    expect(response.status).toBe(400);
  });
});
