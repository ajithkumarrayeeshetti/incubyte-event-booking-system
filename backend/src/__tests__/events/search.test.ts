import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import eventRoutes from '../../modules/events/event.routes';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use('/api/events', eventRoutes);

describe('GET /api/events/search', () => {
  let token: string;
  beforeAll(async () => {
    await prisma.$connect();
    token = jwt.sign({ userId: '1', role: 'USER' }, process.env.JWT_SECRET || 'supersecret');
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.event.deleteMany();
  });

  it('should filter events by name', async () => {
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);

    await prisma.event.create({
      data: {
        code: 'EVT-SEARCH-001',
        name: 'Music Festival',
        venue: 'Stadium',
        category: 'Concert',
        dateTime: futureDate,
        ticketPrice: 100,
        availableSeats: 10,
        totalSeats: 10,
      }
    });

    const response = await request(app)
      .get('/api/events/search?name=music')
      .set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.data.length).toBe(1);
    expect(response.body.data[0].name).toBe('Music Festival');
  });
});
