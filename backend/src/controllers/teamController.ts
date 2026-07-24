import { Request, Response } from 'express';
import { TeamCategory } from '@prisma/client';
import { teamRepository, TeamFilter } from '../repositories/teamRepository';
import { statsService } from '../services/statsService';
import { NotFoundError } from '../utils/errors';
import { paginate, parsePagination } from '../utils/pagination';

export const teamController = {
  /**
   * GET /teams and POST /filter both resolve here: return a paginated, filtered,
   * score-ranked slice of a job's generated teams.
   */
  async list(req: Request, res: Response) {
    const source = req.method === 'POST' ? req.body : req.query;
    const filter: TeamFilter = {
      jobId: String(source.jobId),
      category: source.category as TeamCategory | undefined,
      minCredits: source.minCredits !== undefined ? Number(source.minCredits) : undefined,
      maxCredits: source.maxCredits !== undefined ? Number(source.maxCredits) : undefined,
      minScore: source.minScore !== undefined ? Number(source.minScore) : undefined,
      minProjectedPoints:
        source.minProjectedPoints !== undefined ? Number(source.minProjectedPoints) : undefined,
      captainId: source.captainId,
      viceCaptainId: source.viceCaptainId,
      includesPlayerId: source.includesPlayerId,
    };
    const pagination = parsePagination(source);
    const { data, total } = await teamRepository.findPaged(filter, pagination);
    res.json(paginate(data, total, pagination));
  },

  async getById(req: Request, res: Response) {
    const team = await teamRepository.findById(req.params.id);
    if (!team) throw new NotFoundError('Team not found');
    res.json({ data: team });
  },

  async stats(req: Request, res: Response) {
    const jobId = String(req.query.jobId);
    const stats = await statsService.jobStats(jobId);
    res.json({ data: stats });
  },
};
