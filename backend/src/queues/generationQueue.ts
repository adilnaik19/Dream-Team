import { Queue } from 'bullmq';
import { QUEUE_NAMES, redisConnection } from '../config/redis';

export interface GenerationJobData {
  jobId: string;
}

/** Producer-side handle for enqueuing generation jobs. */
export const generationQueue = new Queue<GenerationJobData>(QUEUE_NAMES.GENERATION, {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: 1000,
    removeOnFail: 500,
  },
});

export function enqueueGeneration(jobId: string) {
  return generationQueue.add('generate', { jobId }, { jobId });
}
