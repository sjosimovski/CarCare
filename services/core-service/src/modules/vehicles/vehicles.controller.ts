/**
 * modules/vehicles/vehicles.controller.ts
 * ----------------------------------------------------------------------------
 * HTTP glue for vehicles. req.userId is guaranteed to be set because the
 * authenticate middleware runs before every route in this module.
 */

import type { Request, Response } from 'express';
import { vehiclesService } from './vehicles.service.js';

export const vehiclesController = {
  /** GET /api/vehicles → list the user's vehicles. */
  async list(req: Request, res: Response): Promise<void> {
    const vehicles = await vehiclesService.list(req.userId!);
    res.json({ items: vehicles });
  },

  /** GET /api/vehicles/:id → one vehicle (404 if not the user's). */
  async getOne(req: Request, res: Response): Promise<void> {
    const vehicle = await vehiclesService.getById(req.userId!, req.params.id!);
    res.json({ vehicle });
  },

  /** POST /api/vehicles → create. */
  async create(req: Request, res: Response): Promise<void> {
    const vehicle = await vehiclesService.create(req.userId!, req.body);
    res.status(201).json({ vehicle });
  },

  /** PUT /api/vehicles/:id → update. */
  async update(req: Request, res: Response): Promise<void> {
    const vehicle = await vehiclesService.update(req.userId!, req.params.id!, req.body);
    res.json({ vehicle });
  },

  /** DELETE /api/vehicles/:id → remove (204 No Content). */
  async remove(req: Request, res: Response): Promise<void> {
    await vehiclesService.remove(req.userId!, req.params.id!);
    res.status(204).send();
  },
};
