import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authRoutes } from '../../modules/auth/auth.routes';
import { eventRoutes } from '../../modules/events/event.routes';
import { bookingRoutes } from '../../modules/bookings/booking.routes';
import { authenticate } from '../../middleware/auth.middleware';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/events', authenticate, eventRoutes);
app.use('/api/bookings', authenticate, bookingRoutes);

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
    await prisma.user.deleteMany();
  });

  it('should successfully book 2 tickets for an upcoming event', async () => {
    const user = await prisma.user.create({
      data: { name: 'Test User', email: 'user@test.com', passwordHash: 'hash', role: 'USER' }
    });

    const event = await prisma.event.create({
      data: {
        code: 'EVT-BOOK-001',
        name: 'Music Festival',
        venue: 'Stadium',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 50000, // 500.00 currency units
        availableSeats: 100,
        totalSeats: 100,
      }
    });

    // Mock auth header for the test user
    const token = 'mock_user_token';

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      eventId: event.id,
      tickets: 2,
      totalPrice: '100000',
      status: 'CONFIRMED'
    });

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.availableSeats).toBe(98);
  });
});
