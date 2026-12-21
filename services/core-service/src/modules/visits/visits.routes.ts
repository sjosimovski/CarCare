/**
 * modules/visits/visits.routes.ts
 * ----------------------------------------------------------------------------
 * GET /api/visits: counts the visit and returns the total, e.g. { "visits": 7 }.
 * Public (no login needed).
 */

import { Router } from 'express';
import { asyncHandler } from '../../common/middleware/errorHandler.js';
import { visitsRepository } from './visits.repository.js';

export const visitsRouter = Router();

visitsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const visits = await visitsRepository.increment();
    res.json({ visits });
  }),
);
