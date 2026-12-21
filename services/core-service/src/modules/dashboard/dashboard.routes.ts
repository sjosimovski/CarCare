/**
 * modules/dashboard/dashboard.routes.ts
 * ----------------------------------------------------------------------------
 * Routes for /api/dashboard. Protected, and the summary query is validated.
 */

import { Router } from 'express';
import { authenticate } from '../../common/middleware/authenticate.js';
import { validateQuery } from '../../common/middleware/validate.js';
import { asyncHandler } from '../../common/middleware/errorHandler.js';
import { dashboardController, summaryQuerySchema } from './dashboard.controller.js';

export const dashboardRouter = Router();

dashboardRouter.use(authenticate);
dashboardRouter.get('/summary', validateQuery(summaryQuerySchema), asyncHandler(dashboardController.summary));
