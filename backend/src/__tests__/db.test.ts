import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import express from 'express';

const app = express();
app.get('/test-db', async (req, res) => {
  const prisma = new PrismaClient();
  const count = await prisma.user.count();
  res.json({ count });
});

describe('Database Connection', () => {
  it('should connect to the database', async () => {
    const response = await request(app).get('/test-db');
    expect(response.status).toBe(200);
    expect(response.body.count).toBe(0);
  });
});
