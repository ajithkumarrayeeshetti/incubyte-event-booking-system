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

describe('POST /api/bookings/:id/cancel - Mandatory Tests', () => {
  let userToken: string;
  let otherUserToken: string;
  let adminToken: string;
  let userId: string;
  let otherUserId: string;

  beforeEach(async () => {
    // Setup fresh test users for each test to avoid FK constraints
    const user = await prisma.user.create({
      data: { email: `owner-${Date.now()}@test.com`, passwordHash: 'hash', role: 'USER', name: 'Owner User' }
    });
    userId = user.id;
    userToken = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || 'supersecret');

    const otherUser = await prisma.user.create({
      data: { email: `other-${Date.now()}@test.com`, passwordHash: 'hash', role: 'USER', name: 'Other User' }
    });
    otherUserId = otherUser.id;
    otherUserToken = jwt.sign({ userId: otherUser.id, role: otherUser.role }, process.env.JWT_SECRET || 'supersecret');

    const admin = await prisma.user.create({
      data: { email: `admin-${Date.now()}@test.com`, passwordHash: 'hash', role: 'ADMIN', name: 'Admin User' }
    });
    adminToken = jwt.sign({ userId: admin.id, role: admin.role }, process.env.JWT_SECRET || 'supersecret');
  });

  it('1. Successful cancellation & 2. Seat restoration & 3. CANCELLED status & 4. Timestamp & 5. Historical price', async () => {
    const event = await prisma.event.create({
      data: {
        code: `EVT-CANCEL-SUCCESS-${Date.now()}`,
        name: 'Event',
        venue: 'Hall',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        availableSeats: 95,
        totalSeats: 100
      }
    });

    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId: event.id,
        tickets: 5,
        unitPrice: 500,
        totalPrice: 2500,
        status: 'CONFIRMED'
      }
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('CANCELLED');
    expect(response.body.data.cancelledAt).toBeDefined();
    expect(Number(response.body.data.totalPrice)).toBe(2500);

    // Verify persisted database state
    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.availableSeats).toBe(100);
  });

  it('6. Unauthenticated request rejected', async () => {
    const response = await request(app).post('/api/bookings/550e8400-e29b-41d4-a716-446655440000/cancel');
    expect(response.status).toBe(401);
  });

  it('7. Another user cannot cancel', async () => {
    const event = await prisma.event.create({
      data: {
        code: `EVT-OTHER-CANCEL-${Date.now()}`,
        name: 'Event',
        venue: 'Hall',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        availableSeats: 95,
        totalSeats: 100
      }
    });

    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId: event.id,
        tickets: 5,
        unitPrice: 500,
        totalPrice: 2500,
        status: 'CONFIRMED'
      }
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${otherUserToken}`);

    expect(response.status).toBe(403);
  });

  it('8. Administrator cannot cancel another user\'s booking', async () => {
    const event = await prisma.event.create({
      data: {
        code: `EVT-ADMIN-CANCEL-${Date.now()}`,
        name: 'Event',
        venue: 'Hall',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        availableSeats: 95,
        totalSeats: 100
      }
    });

    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId: event.id,
        tickets: 5,
        unitPrice: 500,
        totalPrice: 2500,
        status: 'CONFIRMED'
      }
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(403);
  });

  it('9. Invalid booking UUID & 10. Nonexistent booking', async () => {
    const invalidUuidRes = await request(app)
      .post('/api/bookings/invalid-uuid/cancel')
      .set('Authorization', `Bearer ${userToken}`);
    expect(invalidUuidRes.status).toBe(400);

    const nonexistentRes = await request(app)
      .post('/api/bookings/550e8400-e29b-41d4-a716-446655440000/cancel')
      .set('Authorization', `Bearer ${userToken}`);
    expect(nonexistentRes.status).toBe(404);
  });

  it('11. Already cancelled booking rejected', async () => {
    const event = await prisma.event.create({
      data: {
        code: `EVT-ALREADY-CANCELLED-${Date.now()}`,
        name: 'Event',
        venue: 'Hall',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        availableSeats: 100,
        totalSeats: 100
      }
    });

    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId: event.id,
        tickets: 5,
        unitPrice: 500,
        totalPrice: 2500,
        status: 'CANCELLED',
        cancelledAt: new Date()
      }
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(409);
  });

  it('12. Past event cancellation rejected & 13. Started event cancellation rejected', async () => {
    const pastEvent = await prisma.event.create({
      data: {
        code: `EVT-PAST-${Date.now()}`,
        name: 'Past Event',
        venue: 'Hall',
        category: 'Concert',
        dateTime: new Date(Date.now() - 3600000),
        ticketPrice: 500,
        availableSeats: 95,
        totalSeats: 100
      }
    });

    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId: pastEvent.id,
        tickets: 5,
        unitPrice: 500,
        totalPrice: 2500,
        status: 'CONFIRMED'
      }
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(409);
  });

  it('15. Cancelled booking remains in My Bookings', async () => {
    const event = await prisma.event.create({
      data: {
        code: `EVT-MY-BOOKINGS-CANCEL-${Date.now()}`,
        name: 'Event',
        venue: 'Hall',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        availableSeats: 95,
        totalSeats: 100
      }
    });

    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId: event.id,
        tickets: 5,
        unitPrice: 500,
        totalPrice: 2500,
        status: 'CONFIRMED'
      }
    });

    await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    const myBookingsRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(myBookingsRes.status).toBe(200);
    expect(myBookingsRes.body.data.length).toBe(1);
    expect(myBookingsRes.body.data[0].status).toBe('CANCELLED');
  });

  it('17. Concurrent double cancellation prevention & 18. Cancelled seats can be booked again', async () => {
    const event = await prisma.event.create({
      data: {
        code: `EVT-CONCURRENCY-CANCEL-${Date.now()}`,
        name: 'Event',
        venue: 'Hall',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        availableSeats: 95,
        totalSeats: 100
      }
    });

    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId: event.id,
        tickets: 5,
        unitPrice: 500,
        totalPrice: 2500,
        status: 'CONFIRMED'
      }
    });

    const requests = Array.from({ length: 10 }).map(() =>
      request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`)
    );

    const responses = await Promise.all(requests);
    const successes = responses.filter(r => r.status === 200);
    const failures = responses.filter(r => r.status === 409);

    expect(successes.length).toBe(1);
    expect(failures.length).toBe(9);

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.availableSeats).toBe(100);

    const bookAgainRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 10 });

    expect(bookAgainRes.status).toBe(201);
    const finalEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(finalEvent?.availableSeats).toBe(90);
  });
});