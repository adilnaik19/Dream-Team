import { Request, Response } from 'express';
import { matchService } from '../services/matchService';

export const matchController = {
  async list(_req: Request, res: Response) {
    const matches = await matchService.list();
    res.json({ data: matches });
  },

  async getById(req: Request, res: Response) {
    const match = await matchService.getById(req.params.id);
    res.json({ data: match });
  },
};
