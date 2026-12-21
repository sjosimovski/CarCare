/**
 * server.ts — entry point that starts core-service.
 */

import { env } from './common/config/env.js';
import { createApp } from './app.js';
import { logger } from './common/lib/logger.js';

const app = createApp();

app.listen(env.PORT, () => {
  logger.info(`core-service listening on port ${env.PORT}`, { env: env.NODE_ENV });
});
