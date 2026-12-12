import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authRoutes } from '../modules/auth/auth.routes';
import { eventRoutes } from '../modules/events/event.routes';
import { authenticate, authorize } from '../middleware/rbac.middleware';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/events', authenticate, authorize(['ADMIN']), eventRoutes);

describe('POST /api/events', () => {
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

  it('should successfully create an event as admin', async () => {
    // 1. Register and Login Admin
    // ... logic to get admin token ...
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', 'Bearer <admin_token>')
      .send({
        eventCode: 'HYD-MUSIC-001',
        name: 'Hyderabad Music Festival',
        venue: 'Gachibowli Stadium',
        category: 'Concert',
        eventDate: '2027-12-20T18:30:00+05:30',
        ticketPrice: 999.00,
        availableSeats: 500
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.eventCode).toBe('HYD-MUSIC-001');
  });
});

