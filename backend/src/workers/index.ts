import { Worker } from 'bullmq';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { getRedisConnection, QUEUE_NAMES } from '../config/redis';
import { GenerationJobData } from '../queues/generationQueue';
import { generationService } from '../services/generationService';

const redisConnection = getRedisConnection();

/**
 * Background worker that runs persisted generation jobs off the request path.
 * Multiple worker processes (or a higher concurrency) parallelise generation.
 */
const worker = new Worker<GenerationJobData>(
  QUEUE_NAMES.GENERATION,
  async (job) => {
    logger.info({ jobId: job.data.jobId }, 'Processing generation job');
    return generationService.processJob(job.data.jobId);
  },
  {
    connection: redisConnection,
    concurrency: env.GENERATION_WORKER_CONCURRENCY,
  },
);

worker.on('completed', (job, result) => {
  logger.info({ jobId: job.data.jobId, result }, 'Generation job finished');
});

worker.on('failed', (job, err) => {
  logger.error({ jobId: job?.data.jobId, err }, 'Generation job failed');
});

logger.info({ concurrency: env.GENERATION_WORKER_CONCURRENCY }, 'Team-generation worker started');

async function shutdown() {
  logger.info('Shutting down worker...');
  await worker.close();
  await redisConnection.quit();
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
