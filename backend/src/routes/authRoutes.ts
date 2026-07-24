import { Router } from 'express';
import { authController } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { loginSchema, registerSchema } from '../schemas';
import { asyncHandler } from '../utils/asyncHandler';

export const authRoutes = Router();

authRoutes.post(
  '/register',
  validate({ body: registerSchema }),
  asyncHandler(authController.register),
);
authRoutes.post('/login', validate({ body: loginSchema }), asyncHandler(authController.login));
authRoutes.get('/me', authenticate, asyncHandler(authController.me));
