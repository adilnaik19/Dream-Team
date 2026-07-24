import { PrismaClient } from '@prisma/client';
import { env } from './env';

/**
 * A single shared PrismaClient instance. In development we attach it to the
 * global object to avoid exhausting the connection pool on hot reloads.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
