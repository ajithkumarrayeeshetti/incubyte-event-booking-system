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
app.use('/api/bookings', bookingRoutes);

describe('Booking Management API & Concurrency', () => {
  let token: string;
  let userId: string;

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

    const user = await prisma.user.create({
      data: { name: 'Test User', email: 'user@test.com', passwordHash: 'hash', role: 'USER' }
    });
    userId = user.id;
    token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || 'supersecret');
  });

  it('should retrieve personal bookings via GET /api/bookings/me', async () => {
    const event = await prisma.event.create({
      data: {
        code: 'EVT-ME-001',
        name: 'My Festival',
        venue: 'Stadium',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 1000,
        availableSeats: 50,
        totalSeats: 50,
      }
    });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 3 });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.length).toBe(1);
    expect(response.body.data[0].tickets).toBe(3);
    expect(response.body.data[0].event.name).toBe('My Festival');
  });

  it('should handle concurrency scenario A (1 seat, 10 requests)', async () => {
    const event = await prisma.event.create({
      data: {
        code: 'EVT-CONC-001',
        name: 'Exclusive Show',
        venue: 'Club',
        category: 'Live',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 1000,
        availableSeats: 1,
        totalSeats: 1,
      }
    });

    const requests = Array.from({ length: 10 }).map(() =>
      request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 })
    );

    const responses = await Promise.all(requests);
    const successes = responses.filter(r => r.status === 201);
    const failures = responses.filter(r => r.status === 409);

    expect(successes.length).toBe(1);
    expect(failures.length).toBe(9);

    const finalEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(finalEvent?.availableSeats).toBe(0);
  });
});
