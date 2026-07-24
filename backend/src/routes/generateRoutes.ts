import { Router } from 'express';
import { generationController } from '../controllers/generationController';
import { authenticate } from '../middleware/auth';
import { auditLog } from '../middleware/audit';
import { generationRateLimiter } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { generateRequestSchema, idParamSchema } from '../schemas';
import { asyncHandler } from '../utils/asyncHandler';

export const generateRoutes = Router();

// POST /generate
generateRoutes.post(
  '/',
  authenticate,
  generationRateLimiter,
  validate({ body: generateRequestSchema }),
  auditLog('GENERATE', 'GenerationJob'),
  asyncHandler(generationController.generate),
);

// GET /generate/jobs/:id
generateRoutes.get(
  '/jobs/:id',
  authenticate,
  validate({ params: idParamSchema }),
  asyncHandler(generationController.getJob),
);
