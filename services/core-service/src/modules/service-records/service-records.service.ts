/**
 * modules/service-records/service-records.service.ts
 * ----------------------------------------------------------------------------
 * Business rules for service records, including two important ones:
 *
 *   1. OWNERSHIP: you can only attach a record to a vehicle you own. We check
 *      the vehicle first and 404 if it isn't yours — this stops someone logging
 *      a service onto another person's car.
 *
 *   2. MILEAGE: if a service reports a higher odometer reading than the vehicle
 *      currently has, we bump the vehicle's currentMileage. A car's mileage
 *      only ever goes up.
 */

import type { Paginated, ServiceRecord, ServiceRecordInput } from '@carcare/shared';
import { NotFoundError } from '../../common/errors/AppError.js';
import { vehiclesRepository } from '../vehicles/vehicles.repository.js';
import { serviceRecordsRepository, type ListOptions } from './service-records.repository.js';

/** Convert a Prisma row into the API shape (Decimal → number, Date → string). */
function serialise(row: {
  id: string;
  vehicleId: string;
  date: Date;
  mileage: number;
  serviceType: ServiceRecord['serviceType'];
  description: string;
  shopName: string | null;
  totalCost: { toString(): string };
  createdAt: Date;
  updatedAt: Date;
}): ServiceRecord {
  return {
    id: row.id,
    vehicleId: row.vehicleId,
    // Store the date part only (the UI shows a day, not a time).
    date: row.date.toISOString().slice(0, 10),
    mileage: row.mileage,
    serviceType: row.serviceType,
    description: row.description,
    shopName: row.shopName ?? '',
    // Prisma returns Decimal as a special object; Number() gives us a plain
    // number for JSON. Safe here because costs are far below precision limits.
    totalCost: Number(row.totalCost.toString()),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const serviceRecordsService = {
  /** A filtered, paginated page of the user's service history. */
  async list(opts: ListOptions): Promise<Paginated<ServiceRecord>> {
    // Run the page query and the total-count query together for speed.
    const [rows, total] = await Promise.all([
      serviceRecordsRepository.findPage(opts),
      serviceRecordsRepository.count(opts),
    ]);

    return {
      items: rows.map(serialise),
      page: opts.page,
      pageSize: opts.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / opts.pageSize)),
    };
  },

  /** One record or 404. */
  async getById(userId: string, id: string): Promise<ServiceRecord> {
    const row = await serviceRecordsRepository.findByIdForUser(id, userId);
    if (!row) throw new NotFoundError('Service record');
    return serialise(row);
  },

  /** Create a record after checking the target vehicle belongs to the user. */
  async create(userId: string, input: ServiceRecordInput): Promise<ServiceRecord> {
    const vehicle = await vehiclesRepository.findByIdForUser(input.vehicleId, userId);
    if (!vehicle) throw new NotFoundError('Vehicle'); // not yours → pretend it's gone

    const row = await serviceRecordsRepository.create(input);

    // Business rule 2: keep the vehicle's odometer up to date.
    if (input.mileage > vehicle.currentMileage) {
      await vehiclesRepository.updateMileage(vehicle.id, input.mileage);
    }

    return serialise(row);
  },

  /** Update a record (re-checking ownership of both record and vehicle). */
  async update(userId: string, id: string, input: ServiceRecordInput): Promise<ServiceRecord> {
    // The new vehicleId must also be one the user owns.
    const vehicle = await vehiclesRepository.findByIdForUser(input.vehicleId, userId);
    if (!vehicle) throw new NotFoundError('Vehicle');

    const count = await serviceRecordsRepository.updateForUser(id, userId, input);
    if (count === 0) throw new NotFoundError('Service record');

    if (input.mileage > vehicle.currentMileage) {
      await vehiclesRepository.updateMileage(vehicle.id, input.mileage);
    }

    return this.getById(userId, id);
  },

  /** Delete a record or 404. */
  async remove(userId: string, id: string): Promise<void> {
    const count = await serviceRecordsRepository.deleteForUser(id, userId);
    if (count === 0) throw new NotFoundError('Service record');
  },
};
