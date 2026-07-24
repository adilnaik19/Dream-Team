import { Router } from 'express';
import { authRoutes } from './authRoutes';
import { exportRoutes } from './exportRoutes';
import { generateRoutes } from './generateRoutes';
import { matchRoutes } from './matchRoutes';
import { playerRoutes } from './playerRoutes';
import { filterRoutes, teamRoutes } from './teamRoutes';

export const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/matches', matchRoutes);
apiRouter.use('/players', playerRoutes);
apiRouter.use('/generate', generateRoutes);
apiRouter.use('/filter', filterRoutes);
apiRouter.use('/teams', teamRoutes);
apiRouter.use('/export', exportRoutes);
