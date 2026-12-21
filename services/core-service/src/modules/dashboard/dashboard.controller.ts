/**
 * modules/dashboard/dashboard.controller.ts
 * ----------------------------------------------------------------------------
 * HTTP glue for the dashboard, plus the query schema for its optional filters
 * (?from=&to=&vehicleId=).
 */

import type { Request, Response } from 'express';
import { z } from 'zod';
import { dashboardService } from './dashboard.service.js';

export const summaryQuerySchema = z.object({
  vehicleId: z.string().uuid().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

export const dashboardController = {
  /** GET /api/dashboard/summary → every number the dashboard charts need. */
  async summary(req: Request, res: Response): Promise<void> {
    const q = res.locals.query as z.infer<typeof summaryQuerySchema>;
    const summary = await dashboardService.getSummary({ userId: req.userId!, ...q });
    res.json(summary);
  },
};
