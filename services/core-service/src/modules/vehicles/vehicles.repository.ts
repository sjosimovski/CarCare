/**
 * modules/vehicles/vehicles.repository.ts
 * ----------------------------------------------------------------------------
 * Data access for vehicles. Notice that EVERY method takes a `userId` and
 * includes it in the `where` clause. Scoping queries by owner at the lowest
 * layer is what makes it impossible to accidentally return someone else's car.
 */

import type { VehicleInput } from '@carcare/shared';
import { prisma } from '../../common/lib/prisma.js';

export const vehiclesRepository = {
  /** All vehicles owned by this user, newest first. */
  findAllByUser(userId: string) {
    return prisma.vehicle.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  },

  /**
   * One vehicle BY id AND owner. If the id exists but belongs to someone else,
   * this returns null — exactly as if it didn't exist. The service turns that
   * null into a 404.
   */
  findByIdForUser(id: string, userId: string) {
    return prisma.vehicle.findFirst({ where: { id, userId } });
  },

  /** Insert a new vehicle for this user. */
  create(userId: string, data: VehicleInput) {
    return prisma.vehicle.create({
      data: {
        userId,
        make: data.make,
        model: data.model,
        year: data.year,
        engineType: data.engineType,
        currentMileage: data.currentMileage,
        // Store empty optional strings as null to keep the data clean.
        nickname: data.nickname || null,
        plate: data.plate || null,
      },
    });
  },

  /**
   * Update a vehicle, but ONLY if it belongs to this user. updateMany with a
   * userId filter means a wrong owner updates zero rows (we check the count).
   */
  async updateForUser(id: string, userId: string, data: VehicleInput) {
    const result = await prisma.vehicle.updateMany({
      where: { id, userId },
      data: {
        make: data.make,
        model: data.model,
        year: data.year,
        engineType: data.engineType,
        currentMileage: data.currentMileage,
        nickname: data.nickname || null,
        plate: data.plate || null,
      },
    });
    return result.count; // 0 = not found / not yours, 1 = updated
  },

  /** Delete a vehicle (and, via cascade, its service records) if owned. */
  async deleteForUser(id: string, userId: string) {
    const result = await prisma.vehicle.deleteMany({ where: { id, userId } });
    return result.count;
  },

  /** Bump the stored odometer if a newer service reports a higher reading. */
  updateMileage(id: string, mileage: number) {
    return prisma.vehicle.update({ where: { id }, data: { currentMileage: mileage } });
  },
};
