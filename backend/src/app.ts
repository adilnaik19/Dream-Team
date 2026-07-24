import compression from 'compression';
import cors from 'cors';
import express, { Application } from 'express';
import helmet from 'helmet';
import { randomUUID } from 'crypto';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error';
import { apiRateLimiter } from './middleware/rateLimit';
import { apiRouter } from './routes';

export function createApp(): Application {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Attach a request id for correlation.
  app.use((req, _res, next) => {
    req.requestId = randomUUID();
    next();
  });

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'my-dream-team-api', time: new Date().toISOString() });
  });

  app.use('/api', apiRateLimiter, apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
