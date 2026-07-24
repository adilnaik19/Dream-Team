import IORedis from 'ioredis';
import { env } from './env';

/**
 * Shared Redis connection. BullMQ requires `maxRetriesPerRequest: null`.
 */
export const redisConnection = new IORedis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
});

export const QUEUE_NAMES = {
  GENERATION: 'team-generation',
  EXPORT: 'team-export',
} as const;
