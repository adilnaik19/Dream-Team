import { Role } from '@prisma/client';
import { prisma } from '../config/prisma';

export interface CreateUserInput {
  email: string;
  name: string;
  passwordHash: string;
  role?: Role;
}

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  create(input: CreateUserInput) {
    return prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash: input.passwordHash,
        role: input.role ?? 'USER',
      },
    });
  },
};
