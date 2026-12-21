/**
 * app.ts
 * ----------------------------------------------------------------------------
 * Builds the Express application: middleware, routes, error handling.
 *
 * It is kept SEPARATE from server.ts (which actually starts listening) for one
 * big reason: tests can import this `app` and fire fake requests at it with
 * supertest WITHOUT opening a real network port.
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { authRouter } from './modules/auth/auth.routes.js';
import { errorHandler } from './common/middleware/errorHandler.js';

export function createApp() {
  const app = express();

  // --- Global middleware (runs for every request, in this order) ---

  // helmet sets a bunch of sensible security HTTP headers for us.
  app.use(helmet());

  // CORS: allow the browser frontend to call this API. In this project the
  // gateway proxies requests, but we enable it so the service also works when
  // called directly during development.
  app.use(cors());

  // Parse incoming JSON bodies into req.body.
  app.use(express.json());

  // --- Health check: lets Docker / the gateway know the service is alive. ---
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'auth-service' });
  });

  // --- Feature routes ---
  // Everything auth lives under /api/auth. The gateway forwards /api/auth/* here.
  app.use('/api/auth', authRouter);

  // --- Error handler MUST be registered last, after all routes. ---
  app.use(errorHandler);

  return app;
}
