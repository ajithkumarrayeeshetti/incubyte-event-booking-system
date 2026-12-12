import { PrismaClient } from '@prisma/client';
import { cleanTestData } from './utils/clean-test-data';

const prisma = new PrismaClient();

beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.$disconnect();
});

beforeEach(async () => {
  // Clean up any existing test data
  await cleanTestData(prisma);
});