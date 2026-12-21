/**
 * modules/service-records/service-records.controller.ts
 * ----------------------------------------------------------------------------
 * HTTP glue for service records, plus the Zod schema that parses the list
 * query string (?page=&pageSize=&vehicleId=&serviceType=&from=&to=).
 */

import type { Request, Response } from 'express';
import { z } from 'zod';
import { serviceTypeSchema } from '@carcare/shared';
import { serviceRecordsService } from './service-records.service.js';
import type { ListOptions } from './service-records.repository.js';

/**
 * Query parameters for GET /api/service-records. Everything arrives as a string
 * from the URL, so we coerce numbers and dates and apply sensible defaults.
 */
export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  vehicleId: z.string().uuid().optional(),
  serviceType: serviceTypeSchema.optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

export const serviceRecordsController = {
  /** GET /api/service-records → filtered, paginated history. */
  async list(req: Request, res: Response): Promise<void> {
    // validateQuery middleware already parsed + stored this on res.locals.query.
    const q = res.locals.query as z.infer<typeof listQuerySchema>;
    const opts: ListOptions = { userId: req.userId!, ...q };
    const page = await serviceRecordsService.list(opts);
    res.json(page);
  },

  /** GET /api/service-records/:id → one record. */
  async getOne(req: Request, res: Response): Promise<void> {
    const record = await serviceRecordsService.getById(req.userId!, req.params.id!);
    res.json({ record });
  },

  /** POST /api/service-records → create. */
  async create(req: Request, res: Response): Promise<void> {
    const record = await serviceRecordsService.create(req.userId!, req.body);
    res.status(201).json({ record });
  },

  /** PUT /api/service-records/:id → update. */
  async update(req: Request, res: Response): Promise<void> {
    const record = await serviceRecordsService.update(req.userId!, req.params.id!, req.body);
    res.json({ record });
  },

  /** DELETE /api/service-records/:id → remove. */
  async remove(req: Request, res: Response): Promise<void> {
    await serviceRecordsService.remove(req.userId!, req.params.id!);
    res.status(204).send();
  },
};
