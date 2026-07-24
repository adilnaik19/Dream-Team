import { Router } from 'express';
import { teamController } from '../controllers/teamController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { filterRequestSchema, idParamSchema } from '../schemas';
import { asyncHandler } from '../utils/asyncHandler';

export const teamRoutes = Router();

// GET /teams?jobId=...&page=...
teamRoutes.get('/', authenticate, asyncHandler(teamController.list));
// GET /teams/stats?jobId=...
teamRoutes.get('/stats', authenticate, asyncHandler(teamController.stats));
// GET /teams/:id
teamRoutes.get(
  '/:id',
  authenticate,
  validate({ params: idParamSchema }),
  asyncHandler(teamController.getById),
);

// POST /filter (mounted separately, shares controller)
export const filterRoutes = Router();
filterRoutes.post(
  '/',
  authenticate,
  validate({ body: filterRequestSchema }),
  asyncHandler(teamController.list),
);
