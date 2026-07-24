import { Prisma } from '@prisma/client';
import { logger } from '../config/logger';
import { generateTeams, GeneratedTeam, PartialGenerationConfig } from '../engine';
import { toEnginePlayers } from '../mappers/playerMapper';
import { toFantasyTeamInput } from '../mappers/teamMapper';
import { jobRepository } from '../repositories/jobRepository';
import { matchRepository } from '../repositories/matchRepository';
import { teamRepository } from '../repositories/teamRepository';
import { NotFoundError } from '../utils/errors';

const PERSIST_BATCH_SIZE = 2000;

export interface InlineGenerationResult {
  teams: GeneratedTeam[];
  totalGenerated: number;
  totalExplored: number;
  truncated: boolean;
  elapsedMs: number;
}

export const generationService = {
  /**
   * Run generation synchronously and return the ranked teams. Intended for
   * interactive requests with a modest `count`.
   */
  async runInline(
    matchId: string,
    config: PartialGenerationConfig,
  ): Promise<InlineGenerationResult> {
    const match = await matchRepository.findById(matchId);
    if (!match) throw new NotFoundError('Match not found');

    const players = toEnginePlayers(match.players);
    const result = generateTeams(players, { ...config, venueBias: match.venueBias });
    return result;
  },

  /**
   * Create a persisted job for large/asynchronous generation. The heavy lifting
   * is performed by {@link processJob}, typically inside a BullMQ worker.
   */
  async createJob(userId: string, matchId: string, config: PartialGenerationConfig) {
    const exists = await matchRepository.exists(matchId);
    if (!exists) throw new NotFoundError('Match not found');
    return jobRepository.create({
      userId,
      matchId,
      config: config as unknown as Prisma.InputJsonValue,
      requested: config.count ?? 20,
    });
  },

  /**
   * Execute a persisted generation job: run the engine and stream results into
   * the database in batches so 100k+ teams never sit fully in memory at once.
   */
  async processJob(jobId: string): Promise<{ totalGenerated: number }> {
    const job = await jobRepository.findById(jobId);
    if (!job) throw new NotFoundError('Job not found');

    await jobRepository.markRunning(jobId);
    try {
      const match = await matchRepository.findById(job.matchId);
      if (!match) throw new NotFoundError('Match not found');

      const players = toEnginePlayers(match.players);
      const config = job.config as unknown as PartialGenerationConfig;
      const result = generateTeams(players, { ...config, venueBias: match.venueBias });

      let persisted = 0;
      let batch: Prisma.FantasyTeamCreateManyInput[] = [];
      for (const team of result.teams) {
        batch.push(toFantasyTeamInput(team, jobId, job.matchId));
        if (batch.length >= PERSIST_BATCH_SIZE) {
          persisted += await teamRepository.bulkCreate(batch);
          batch = [];
        }
      }
      if (batch.length > 0) persisted += await teamRepository.bulkCreate(batch);

      await jobRepository.markCompleted(jobId, persisted);
      logger.info({ jobId, persisted, explored: result.totalExplored }, 'Generation job completed');
      return { totalGenerated: persisted };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      await jobRepository.markFailed(jobId, message);
      throw err;
    }
  },

  getJob(jobId: string) {
    return jobRepository.findById(jobId);
  },
};
