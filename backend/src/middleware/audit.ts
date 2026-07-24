import { NextFunction, Request, Response } from 'express';
import { auditRepository } from '../repositories/auditRepository';
import { logger } from '../config/logger';

/**
 * Records an audit-log entry for state-changing requests. Failures are logged
 * but never block the request.
 */
export function auditLog(action: string, entity: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    res.on('finish', () => {
      // Only record successful mutations.
      if (res.statusCode >= 400) return;
      void auditRepository
        .create({
          userId: req.user?.id,
          action,
          entity,
          entityId: (req.params.id as string) ?? undefined,
          metadata: { method: req.method, path: req.path, status: res.statusCode },
          ip: req.ip,
          userAgent: req.headers['user-agent'],
        })
        .catch((err) => logger.warn({ err }, 'Failed to write audit log'));
    });
    next();
  };
}
