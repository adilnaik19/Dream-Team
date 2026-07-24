import { JobStatus, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

export const jobRepository = {
  create(input: {
    userId: string;
    matchId: string;
    config: Prisma.InputJsonValue;
    requested: number;
  }) {
    return prisma.generationJob.create({
      data: {
        userId: input.userId,
        matchId: input.matchId,
        config: input.config,
        requested: input.requested,
        status: 'PENDING',
      },
    });
  },

  findById(id: string) {
    return prisma.generationJob.findUnique({ where: { id } });
  },

  listByUser(userId: string) {
    return prisma.generationJob.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  },

  markRunning(id: string) {
    return prisma.generationJob.update({
      where: { id },
      data: { status: 'RUNNING', startedAt: new Date() },
    });
  },

  markCompleted(id: string, totalGenerated: number) {
    return prisma.generationJob.update({
      where: { id },
      data: { status: 'COMPLETED', totalGenerated, completedAt: new Date() },
    });
  },

  markFailed(id: string, error: string) {
    return prisma.generationJob.update({
      where: { id },
      data: { status: 'FAILED', error, completedAt: new Date() },
    });
  },

  updateStatus(id: string, status: JobStatus) {
    return prisma.generationJob.update({ where: { id }, data: { status } });
  },
};
