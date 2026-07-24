import { Request, Response } from 'express';
import { matchService } from '../services/matchService';

export const playerController = {
  async listByMatch(req: Request, res: Response) {
    const matchId = req.query.matchId as string;
    const players = await matchService.listPlayers(matchId);
    res.json({ data: players });
  },
};
