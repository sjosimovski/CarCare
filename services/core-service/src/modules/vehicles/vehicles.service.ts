/**
 * modules/vehicles/vehicles.service.ts
 * ----------------------------------------------------------------------------
 * Business rules for vehicles. Turns "not found / not yours" into a 404 and
 * serialises database rows into the API shape.
 */

import type { Vehicle, VehicleInput } from '@carcare/shared';
import { NotFoundError } from '../../common/errors/AppError.js';
import { vehiclesRepository } from './vehicles.repository.js';

/** Convert a Prisma Vehicle row (Date objects) into the API shape (strings). */
function serialise(row: {
  id: string;
  userId: string;
  make: string;
  model: string;
  year: number;
  engineType: Vehicle['engineType'];
  currentMileage: number;
  nickname: string | null;
  plate: string | null;
  createdAt: Date;
  updatedAt: Date;
}): Vehicle {
  return {
    id: row.id,
    userId: row.userId,
    make: row.make,
    model: row.model,
    year: row.year,
    engineType: row.engineType,
    currentMileage: row.currentMileage,
    // API uses empty string for "not set"; DB uses null.
    nickname: row.nickname ?? '',
    plate: row.plate ?? '',
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const vehiclesService = {
  /** List all of a user's vehicles. */
  async list(userId: string): Promise<Vehicle[]> {
    const rows = await vehiclesRepository.findAllByUser(userId);
    return rows.map(serialise);
  },

  /** Get one vehicle or throw 404. Used by the detail page. */
  async getById(userId: string, id: string): Promise<Vehicle> {
    const row = await vehiclesRepository.findByIdForUser(id, userId);
    if (!row) throw new NotFoundError('Vehicle');
    return serialise(row);
  },

  /** Create a vehicle for the user. */
  async create(userId: string, input: VehicleInput): Promise<Vehicle> {
    const row = await vehiclesRepository.create(userId, input);
    return serialise(row);
  },

  /** Update a vehicle; throws 404 if it isn't the user's. */
  async update(userId: string, id: string, input: VehicleInput): Promise<Vehicle> {
    const count = await vehiclesRepository.updateForUser(id, userId, input);
    if (count === 0) throw new NotFoundError('Vehicle');
    // Re-read so we return the fresh, complete record.
    return this.getById(userId, id);
  },

  /** Delete a vehicle; throws 404 if it isn't the user's. */
  async remove(userId: string, id: string): Promise<void> {
    const count = await vehiclesRepository.deleteForUser(id, userId);
    if (count === 0) throw new NotFoundError('Vehicle');
  },
};
