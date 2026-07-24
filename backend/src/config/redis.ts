import IORedis, { RedisOptions } from 'ioredis';
import { env } from './env';
import { logger } from './logger';

/**
 * Redis is only required for background (async) generation jobs via BullMQ.
 * The core API — including inline team generation — works without it.
 *
 * The connection is created lazily and only when a queue/worker actually needs
 * it, so a running-without-Redis setup (e.g. local dev without Docker) never
 * attempts to connect. An `error` listener is attached to prevent unhandled
 * connection errors from crashing the process when Redis is absent.
 */
const redisOptions: RedisOptions = {
  maxRetriesPerRequest: null, // required by BullMQ
  enableReadyCheck: true,
  lazyConnect: true, // do not connect until a command is issued
  retryStrategy: (times) => Math.min(times * 500, 5000),
};

let connection: IORedis | null = null;
let warned = false;

/** Get (or lazily create) the shared Redis connection used by BullMQ. */
export function getRedisConnection(): IORedis {
  if (!connection) {
    connection = new IORedis(env.REDIS_URL, redisOptions);
    connection.on('error', (err: Error) => {
      if (!warned) {
        logger.warn(
          { err: err.message },
          'Redis unavailable — background/async generation jobs are disabled. Inline generation still works.',
        );
        warned = true;
      }
    });
  }
  return connection;
}

export const QUEUE_NAMES = {
  GENERATION: 'team-generation',
  EXPORT: 'team-export',
} as const;
