import { Request, Response } from 'express';
import { authService } from '../services/authService';
import { UnauthorizedError } from '../utils/errors';

export const authController = {
  async register(req: Request, res: Response) {
    const { email, name, password } = req.body;
    const result = await authService.register(email, name, password);
    res.status(201).json(result);
  },

  async login(req: Request, res: Response) {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json(result);
  },

  async me(req: Request, res: Response) {
    if (!req.user) throw new UnauthorizedError();
    const user = await authService.me(req.user.id);
    res.json({ user });
  },
};
