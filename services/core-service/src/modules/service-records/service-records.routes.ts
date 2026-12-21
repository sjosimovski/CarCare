/**
 * modules/service-records/service-records.routes.ts
 * ----------------------------------------------------------------------------
 * Routes for /api/service-records. Protected by authenticate like all core
 * routes. The list route validates the query string; create/update validate
 * the body.
 */

import { Router } from 'express';
import { serviceRecordInputSchema } from '@carcare/shared';
import { authenticate } from '../../common/middleware/authenticate.js';
import { validate, validateQuery } from '../../common/middleware/validate.js';
import { asyncHandler } from '../../common/middleware/errorHandler.js';
import { serviceRecordsController, listQuerySchema } from './service-records.controller.js';

export const serviceRecordsRouter = Router();

serviceRecordsRouter.use(authenticate);

serviceRecordsRouter.get('/', validateQuery(listQuerySchema), asyncHandler(serviceRecordsController.list));
serviceRecordsRouter.get('/:id', asyncHandler(serviceRecordsController.getOne));
serviceRecordsRouter.post('/', validate(serviceRecordInputSchema), asyncHandler(serviceRecordsController.create));
serviceRecordsRouter.put('/:id', validate(serviceRecordInputSchema), asyncHandler(serviceRecordsController.update));
serviceRecordsRouter.delete('/:id', asyncHandler(serviceRecordsController.remove));
