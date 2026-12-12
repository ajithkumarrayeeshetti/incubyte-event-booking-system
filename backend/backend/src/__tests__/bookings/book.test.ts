import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authRoutes } from '../../modules/auth/auth.routes';
import { eventRoutes } from '../../modules/events/event.routes';
import { authenticate } from '../../middleware/auth.middleware';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
// Need to add booking routes here when implemented
// app.use('/api/events', authenticate, bookingRoutes);

describe('POST /api/events/:id/book', () => {
  beforeAll(async () => await prisma.\());
  afterAll(async () => await prisma.\());
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  it('should successfully book tickets', async () => {
    // Setup event and user
    const event = await prisma.event.create({
      data: {
        code: 'EVT-BOOK-001',
        name: 'Music Festival',
        venue: 'Stadium',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000), // Future
        ticketPrice: 500, // stored as cents/minor units
        availableSeats: 100,
        totalSeats: 100,
      }
    });

    const response = await request(app)
      .post(\/api/events/\/book\)
      .set('Authorization', 'Bearer <user_token>')
      .send({ tickets: 2 });
      
    expect(response.status).toBe(201);
    expect(response.body.data.tickets).toBe(2);
    expect(response.body.data.totalPrice).toBe('1000.00'); // Assuming price formatting
  });
});
