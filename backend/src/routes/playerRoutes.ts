import { Router } from 'express';
import { playerController } from '../controllers/playerController';
import { validate } from '../middleware/validate';
import { matchQuerySchema } from '../schemas';
import { asyncHandler } from '../utils/asyncHandler';

export const playerRoutes = Router();

// GET /players?matchId=...
playerRoutes.get(
  '/',
  validate({ query: matchQuerySchema }),
  asyncHandler(playerController.listByMatch),
);
