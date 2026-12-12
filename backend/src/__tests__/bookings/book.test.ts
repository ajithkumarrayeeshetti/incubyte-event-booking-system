import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import authRoutes from '../../modules/auth/auth.routes';
import eventRoutes from '../../modules/events/event.routes';
import bookingRoutes from '../../modules/bookings/booking.routes';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/events', bookingRoutes);

describe('POST /api/events/:id/book', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.booking.deleteMany(); await prisma.event.deleteMany(); await prisma.user.deleteMany();
  });

  it('should successfully book 2 tickets for an upcoming event', async () => {
    const user = await prisma.user.create({
      data: { name: 'Test User', email: 'user@test.com', passwordHash: 'hash', role: 'USER' }
    });
    const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || 'supersecret');

    const event = await prisma.event.create({
      data: {
        code: 'EVT-BOOK-001',
        name: 'Music Festival',
        venue: 'Stadium',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 50000,
        availableSeats: 100,
        totalSeats: 100,
      }
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
  });
});

