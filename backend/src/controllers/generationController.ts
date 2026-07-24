import { Request, Response } from 'express';
import { enqueueGeneration } from '../queues/generationQueue';
import { generationService } from '../services/generationService';
import { UnauthorizedError, NotFoundError } from '../utils/errors';

export const generationController = {
  /**
   * POST /generate
   * - async=false (default): run inline and return ranked teams immediately.
   * - async=true: create a persisted job, enqueue it, and return the job id.
   */
  async generate(req: Request, res: Response) {
    if (!req.user) throw new UnauthorizedError();
    const { matchId, async: isAsync, config } = req.body;

    if (isAsync) {
      const job = await generationService.createJob(req.user.id, matchId, config);
      await enqueueGeneration(job.id);
      res.status(202).json({
        data: { jobId: job.id, status: job.status },
        message: 'Generation job queued',
      });
      return;
    }

    const result = await generationService.runInline(matchId, config);
    res.json({ data: result });
  },

  async getJob(req: Request, res: Response) {
    const job = await generationService.getJob(req.params.id);
    if (!job) throw new NotFoundError('Job not found');
    res.json({ data: job });
  },
};
