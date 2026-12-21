/**
 * server.ts — the entry point that actually STARTS the auth-service.
 * ----------------------------------------------------------------------------
 * Importing ./common/config/env first means the process refuses to start if the
 * configuration is invalid (fail fast). Then we build the app and listen.
 */

import { env } from './common/config/env.js';
import { createApp } from './app.js';
import { logger } from './common/lib/logger.js';

const app = createApp();

app.listen(env.PORT, () => {
  logger.info(`auth-service listening on port ${env.PORT}`, { env: env.NODE_ENV });
});
