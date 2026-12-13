import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { RegisterInput, LoginInput } from './auth.schema.js';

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
  } catch (e: unknown) {
    if (e instanceof Error && 'code' in e && e.code === 'P2002') {
      throw new Error('Email already registered');
    }
    throw e;
  }
};

export const loginUser = async (input: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isValidPassword = await bcrypt.compare(input.password, user.passwordHash);
  if (!isValidPassword) {
    throw new Error('Invalid credentials');
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET || 'supersecret',
    { expiresIn: '24h' }
  );

  return {
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role }
  };
};
