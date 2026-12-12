import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const admin = await prisma.user.upsert({
      where: { email },
      update: { role: 'ADMIN', passwordHash },
      create: {
        name: 'Administrator',
        email,
        passwordHash,
        role: 'ADMIN',
      },
    });
    console.log('Admin account provisioned:', admin.email);
  } catch (e) {
    console.error('Error provisioning admin:', e);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
