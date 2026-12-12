/**
 * OPTIONAL DEVELOPMENT SEED — creates sample events in the development
 * database only. It is idempotent: running it repeatedly will not
 * duplicate or modify existing data (upserts keyed on unique event
 * codes).
 *
 * SAFETY GUARDS:
 *  - Refuses to run unless the connected database name contains "_dev".
 *  - Never touches the isolated test database or any production database.
 *  - Existing events are left untouched; only missing codes are created.
 *
 * Run with: npx tsx src/scripts/seed-dev-events.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;

// Clearly identified sample data. Prices are in INR.
const SAMPLE_EVENTS = [
  {
    code: 'DEV-EVT-MUSIC-001',
    name: 'Sunrise Fusion Concert',
    venue: 'Gachibowli Stadium, Hyderabad',
    category: 'Concert',
    daysOut: 9,
    ticketPrice: 1499,
    totalSeats: 500,
  },
  {
    code: 'DEV-EVT-SPORTS-001',
    name: 'City Premier League Final',
    venue: 'Indira Sports Complex',
    category: 'Sports',
    daysOut: 16,
    ticketPrice: 899,
    totalSeats: 1000,
  },
  {
    code: 'DEV-EVT-THEATRE-001',
    name: 'Midnight Monologue',
    venue: 'Little Theatre, Jubilee Hills',
    category: 'Theatre',
    daysOut: 5,
    ticketPrice: 650,
    totalSeats: 240,
  },
  {
    code: 'DEV-EVT-CONF-001',
    name: 'Frontend Engineering Summit',
    venue: 'Convention Hall 4, Cyberabad',
    category: 'Conference',
    daysOut: 27,
    ticketPrice: 3999,
    totalSeats: 800,
  },
  {
    code: 'DEV-EVT-COMEDY-001',
    name: 'Open Mic Comedy Night',
    venue: 'The Laugh Factory',
    category: 'Comedy',
    daysOut: 3,
    ticketPrice: 499,
    totalSeats: 150,
  },
  {
    code: 'DEV-EVT-WORKSHOP-001',
    name: 'Creative Storytelling Workshop',
    venue: 'Maker Studio, Kondapur',
    category: 'Workshop',
    daysOut: 12,
    ticketPrice: 1299,
    totalSeats: 60,
  },
  {
    code: 'DEV-EVT-MUSIC-002',
    name: 'Lo-fi Sessions: Live',
    venue: 'Rooftop Arena',
    category: 'Music',
    daysOut: 21,
    ticketPrice: 799,
    totalSeats: 400,
  },
];

async function main() {
  // Guard: only run against a development database.
  const dbName = await prisma.$queryRawUnsafe<{ db: string }>(
    "SELECT current_database() AS db"
  );
  const row = Array.isArray(dbName) ? dbName[0] : dbName;
  if (!row.db.includes('_dev')) {
    throw new Error(
      `Refusing to seed: connected to "${row.db}". This script only seeds development databases (name must contain "_dev").`
    );
  }

  for (const s of SAMPLE_EVENTS) {
    await prisma.event.upsert({
      where: { code: s.code },
      update: {}, // never modify an existing event
      create: {
        code: s.code,
        name: s.name,
        venue: s.venue,
        category: s.category,
        dateTime: new Date(Date.now() + s.daysOut * DAY),
        ticketPrice: s.ticketPrice,
        totalSeats: s.totalSeats,
        availableSeats: s.totalSeats,
      },
    });
    console.log(`Seeded (or preserved) ${s.code} — ${s.name}`);
  }

  console.log(`\nDevelopment seed complete: ${SAMPLE_EVENTS.length} sample events.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
