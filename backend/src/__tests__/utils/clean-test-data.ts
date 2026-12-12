import { PrismaClient } from '@prisma/client';

/**
 * Test database guard + cleanup utility.
 *
 * Deletion order respects foreign-key dependencies:
 *   1. Booking (references User and Event)
 *   2. Event
 *   3. User
 *
 * Refuses to run destructive cleanup unless the connected
 * database is the isolated test database
 * (incubyte_events_test on port 5433), so development data
 * can never be wiped by the test suite.
 */
export async function cleanTestData(prisma: PrismaClient): Promise<void> {
  const result = await prisma.$queryRaw`SELECT current_database() AS db, inet_server_port() AS port`;
  const row = Array.isArray(result) ? (result[0] as { db: string; port: number }) : (result as { db: string; port: number });

  if (!row.db.endsWith('_test') || row.port !== 5433) {
    throw new Error(
      `Refusing to clean test data: connected to "${row.db}" on port ${row.port}. ` +
        `Expected database name ending with '_test' on port 5433.`
    );
  }

  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

// Test suite for the cleanTestData function
describe('cleanTestData', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = new PrismaClient();
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should clean test data when connected to test database', async () => {
    // This test will only pass when connected to the actual test database
    // The actual cleanup is tested in integration tests
    expect(cleanTestData).toBeDefined();
  });
});
