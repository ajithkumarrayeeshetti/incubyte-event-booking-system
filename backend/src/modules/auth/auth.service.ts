import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { RegisterInput } from './auth.schema';

const prisma = new PrismaClient();

export const registerUser = async (input: RegisterInput) => {
  const passwordHash = await bcrypt.hash(input.password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: 'USER',
      },
    });
    return { id: user.id, email: user.email, name: user.name };
  } catch (e: any) {
    if (e.code === 'P2002') {
      throw new Error('Email already registered');
    }
    throw e;
  }
};
