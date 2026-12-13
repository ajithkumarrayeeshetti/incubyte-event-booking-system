import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import app from '../app';

const prisma = new PrismaClient();

// Isolated test credentials; the account is removed after the suite.
const adminEmail = 'event-test-admin@eventra.test';
const adminPassword = 'AdminTest123!';

// The app registers users as USER; creating the account with ADMIN role
// mirrors the isolated test environment's provisioning so the suite
// exercises genuine authentication instead of a hand-signed token.
async function provisionAdmin(): Promise<string> {
  await prisma.user.deleteMany({ where: { email: adminEmail } });
  await prisma.user.create({
    data: {
      name: 'Event Test Admin',
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: 'ADMIN',
    },
  });

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: adminEmail, password: adminPassword });

  expect(login.status).toBe(200);
  return login.body.token;
}

describe('POST /api/events', () => {
  let token: string;

  beforeAll(async () => {
    token = await provisionAdmin();
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: adminEmail } });
    await prisma.event.deleteMany();
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.event.deleteMany();
  });

  it('should successfully create an event as admin', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'HYD-MUSIC-001',
        name: 'Hyderabad Music Festival',
        venue: 'Gachibowli Stadium',
        category: 'Concert',
        eventDate: '2027-12-20T18:30:00+05:30',
        ticketPrice: 999,
        availableSeats: 500,
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.code).toBe('HYD-MUSIC-001');
  });

  it('should reject event creation for unauthenticated requests', async () => {
    const response = await request(app)
      .post('/api/events')
      .send({
        code: 'HYD-NOAUTH-001',
        name: 'No Auth Event',
        venue: 'V',
        category: 'Concert',
        eventDate: '2027-12-20T18:30:00+05:30',
        ticketPrice: 100,
        availableSeats: 10,
      });

    expect(response.status).toBe(401);
  });
});
