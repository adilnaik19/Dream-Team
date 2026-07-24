import { Queue } from 'bullmq';
import { getRedisConnection, QUEUE_NAMES } from '../config/redis';

export interface GenerationJobData {
  jobId: string;
}

let queue: Queue<GenerationJobData> | null = null;

/**
 * Lazily create the producer-side queue handle. Creating it on first use (rather
 * than at import time) means the API never opens a Redis connection unless an
 * async generation job is actually requested.
 */
export function getGenerationQueue(): Queue<GenerationJobData> {
  if (!queue) {
    queue = new Queue<GenerationJobData>(QUEUE_NAMES.GENERATION, {
      connection: getRedisConnection(),
      defaultJobOptions: {
        attempts: 2,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: 1000,
        removeOnFail: 500,
      },
    });
  }
  return queue;
}

export function enqueueGeneration(jobId: string) {
  return getGenerationQueue().add('generate', { jobId }, { jobId });
}
