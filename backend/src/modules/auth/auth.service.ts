import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { RegisterInput, LoginInput } from './auth.schema';
import jwt from 'jsonwebtoken';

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

export const loginUser = async (input: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new Error('Invalid credentials');
  }

  const secret = process.env.JWT_SECRET || 'supersecret';
  const token = jwt.sign(
    { userId: user.id, role: user.role },
    secret,
    { expiresIn: '1h' }
  );

  return {
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
    token,
  };
};
