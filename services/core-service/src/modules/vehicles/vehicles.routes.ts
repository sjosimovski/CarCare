/**
 * modules/vehicles/vehicles.routes.ts
 * ----------------------------------------------------------------------------
 * Routes for /api/vehicles. The whole router is protected: `authenticate` is
 * applied once here, so every vehicle route requires a valid token.
 */

import { Router } from 'express';
import { vehicleInputSchema } from '@carcare/shared';
import { authenticate } from '../../common/middleware/authenticate.js';
import { validate } from '../../common/middleware/validate.js';
import { asyncHandler } from '../../common/middleware/errorHandler.js';
import { vehiclesController } from './vehicles.controller.js';

export const vehiclesRouter = Router();

// Require authentication for every route below this line.
vehiclesRouter.use(authenticate);

vehiclesRouter.get('/', asyncHandler(vehiclesController.list));
vehiclesRouter.get('/:id', asyncHandler(vehiclesController.getOne));
vehiclesRouter.post('/', validate(vehicleInputSchema), asyncHandler(vehiclesController.create));
vehiclesRouter.put('/:id', validate(vehicleInputSchema), asyncHandler(vehiclesController.update));
vehiclesRouter.delete('/:id', asyncHandler(vehiclesController.remove));
