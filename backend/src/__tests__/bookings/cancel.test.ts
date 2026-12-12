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
app.use('/api/bookings', bookingRoutes);

describe('POST /api/bookings/:id/cancel', () => {
  let userToken: string;
  let eventId: string;

  beforeAll(async () => {
    await prisma.$connect();
    // Create user
    const user = await prisma.user.create({
      data: { email: 'user@test.com', passwordHash: 'hash', role: 'USER', name: 'Test User' }
    });
    userToken = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || 'supersecret');

    // Create event
    const event = await prisma.event.create({
      data: {
        code: 'EVT-CANCEL-001',
        name: 'Cancellable Event',
        venue: 'Online',
        category: 'Webinar',
        dateTime: new Date(Date.now() + 86400000), // Tomorrow
        ticketPrice: 500,
        availableSeats: 100,
        totalSeats: 100
      }
    });
    eventId = event.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Keep user/event, just clear bookings
    await prisma.booking.deleteMany();
  });

  it('should fail to cancel non-existent booking', async () => {
    const response = await request(app)
      .post('/api/bookings/550e8400-e29b-41d4-a716-446655440000/cancel')
      .set('Authorization', `Bearer ${userToken}`);
    expect(response.status).toBe(404);
  });
});