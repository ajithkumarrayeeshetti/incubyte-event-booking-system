import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import eventRoutes from '../../modules/events/event.routes';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use('/api/events', eventRoutes);

describe('Event Management API', () => {
  let adminToken: string;

  beforeAll(async () => {
    await prisma.$connect();
    adminToken = jwt.sign({ userId: 'admin', role: 'ADMIN' }, process.env.JWT_SECRET || 'supersecret');
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.event.deleteMany();
  });

  it('should update event', async () => {
    const event = await prisma.event.create({
      data: {
        code: 'EVT-1',
        name: 'Music Festival',
        venue: 'Stadium',
        category: 'Concert',
        dateTime: new Date(),
        ticketPrice: 100,
        availableSeats: 10,
        totalSeats: 10,
      }
    });

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'New Festival Name',
      });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('New Festival Name');
  });

  it('should delete event', async () => {
    const event = await prisma.event.create({
      data: {
        code: 'EVT-1',
        name: 'Music Festival',
        venue: 'Stadium',
        category: 'Concert',
        dateTime: new Date(),
        ticketPrice: 100,
        availableSeats: 10,
        totalSeats: 10,
      }
    });

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(response.status).toBe(204);
  });

  it('should add seats', async () => {
    const event = await prisma.event.create({
      data: {
        code: 'EVT-1',
        name: 'Music Festival',
        venue: 'Stadium',
        category: 'Concert',
        dateTime: new Date(),
        ticketPrice: 100,
        availableSeats: 10,
        totalSeats: 10,
      }
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.availableSeats).toBe(60);
  });
});
