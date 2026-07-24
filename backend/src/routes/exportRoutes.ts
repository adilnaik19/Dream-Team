import { Router } from 'express';
import { exportController } from '../controllers/exportController';
import { authenticate } from '../middleware/auth';
import { auditLog } from '../middleware/audit';
import { validate } from '../middleware/validate';
import { exportRequestSchema } from '../schemas';
import { asyncHandler } from '../utils/asyncHandler';

export const exportRoutes = Router();

// POST /export
exportRoutes.post(
  '/',
  authenticate,
  validate({ body: exportRequestSchema }),
  auditLog('EXPORT', 'FantasyTeam'),
  asyncHandler(exportController.export),
);
