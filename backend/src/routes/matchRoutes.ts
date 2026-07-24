import { Router } from 'express';
import { matchController } from '../controllers/matchController';
import { validate } from '../middleware/validate';
import { idParamSchema } from '../schemas';
import { asyncHandler } from '../utils/asyncHandler';

export const matchRoutes = Router();

// GET /matches
matchRoutes.get('/', asyncHandler(matchController.list));
// GET /matches/:id
matchRoutes.get('/:id', validate({ params: idParamSchema }), asyncHandler(matchController.getById));
