/**
 * app.ts — builds the core-service Express application (kept separate from
 * server.ts so tests can use it without opening a port).
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { apiRouter } from './routes.js';
import { errorHandler } from './common/middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  // Health check for Docker / the gateway.
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'core-service' });
  });

  // All feature routes live under /api (the gateway forwards /api/* here,
  // except /api/auth/* which goes to auth-service).
  app.use('/api', apiRouter);

  app.use(errorHandler);
  return app;
}
