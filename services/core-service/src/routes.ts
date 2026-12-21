/**
 * routes.ts
 * ----------------------------------------------------------------------------
 * Mounts every module's router under its URL prefix. app.ts imports this one
 * router, keeping app.ts clean and giving us a single place to see the whole
 * API surface of core-service.
 */

import { Router } from 'express';
import { vehiclesRouter } from './modules/vehicles/vehicles.routes.js';
import { serviceRecordsRouter } from './modules/service-records/service-records.routes.js';
import { dashboardRouter } from './modules/dashboard/dashboard.routes.js';
import { visitsRouter } from './modules/visits/visits.routes.js';

export const apiRouter = Router();

apiRouter.use('/visits', visitsRouter);
apiRouter.use('/vehicles', vehiclesRouter);
apiRouter.use('/service-records', serviceRecordsRouter);
apiRouter.use('/dashboard', dashboardRouter);
