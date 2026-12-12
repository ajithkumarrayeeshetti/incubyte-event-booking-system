import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import express from 'express';

const app = express();
const prisma = new PrismaClient();

app.get('/test-db', async (req, res) => {
  const count = await prisma.user.count();
  res.json({ count });
});

describe('Database Connection', () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany(); await prisma.event.deleteMany(); await prisma.user.deleteMany();
  });

  it('should connect to the database', async () => {
    const response = await request(app).get('/test-db');
    expect(response.status).toBe(200);
    expect(response.body.count).toBe(0);
  });
});

