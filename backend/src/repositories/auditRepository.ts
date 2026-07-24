import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

export interface CreateAuditInput {
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  metadata?: Prisma.InputJsonValue;
  ip?: string;
  userAgent?: string;
}

export const auditRepository = {
  create(input: CreateAuditInput) {
    return prisma.auditLog.create({
      data: {
        userId: input.userId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId,
        metadata: input.metadata,
        ip: input.ip,
        userAgent: input.userAgent,
      },
    });
  },

  list(limit = 100) {
    return prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: limit });
  },
};
