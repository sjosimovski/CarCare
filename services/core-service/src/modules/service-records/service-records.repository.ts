/**
 * modules/service-records/service-records.repository.ts
 * ----------------------------------------------------------------------------
 * Data access for service records.
 *
 * A service record has no userId of its own — it belongs to a vehicle, and the
 * vehicle belongs to a user. So we scope ownership THROUGH the relation:
 *   where: { vehicle: { userId } }
 * Prisma turns that into a JOIN, and a record whose vehicle isn't yours simply
 * never comes back.
 */

import type { Prisma } from '../../generated/prisma/index.js';
import type { ServiceRecordInput, ServiceType } from '@carcare/shared';
import { prisma } from '../../common/lib/prisma.js';

/** Options for listing/filtering a user's service history. */
export interface ListOptions {
  userId: string;
  vehicleId?: string; // filter to one vehicle
  serviceType?: ServiceType; // filter to one category
  from?: Date; // date range start (inclusive)
  to?: Date; // date range end (inclusive)
  page: number; // 1-based
  pageSize: number;
}

export const serviceRecordsRepository = {
  /**
   * Build the Prisma `where` clause shared by the list + count queries so the
   * two can never drift apart.
   */
  buildWhere(opts: ListOptions): Prisma.ServiceRecordWhereInput {
    return {
      // Ownership: the record's vehicle must belong to this user.
      vehicle: { userId: opts.userId },
      // Optional filters — only added when provided.
      ...(opts.vehicleId ? { vehicleId: opts.vehicleId } : {}),
      ...(opts.serviceType ? { serviceType: opts.serviceType } : {}),
      ...(opts.from || opts.to
        ? { date: { ...(opts.from ? { gte: opts.from } : {}), ...(opts.to ? { lte: opts.to } : {}) } }
        : {}),
    };
  },

  /** One page of records, newest first. */
  findPage(opts: ListOptions) {
    const where = this.buildWhere(opts);
    return prisma.serviceRecord.findMany({
      where,
      orderBy: { date: 'desc' },
      skip: (opts.page - 1) * opts.pageSize, // how many to jump over
      take: opts.pageSize, // how many to return
    });
  },

  /** Total number of records matching the same filters (for pagination). */
  count(opts: ListOptions) {
    return prisma.serviceRecord.count({ where: this.buildWhere(opts) });
  },

  /** A single record, only if its vehicle belongs to the user. */
  findByIdForUser(id: string, userId: string) {
    return prisma.serviceRecord.findFirst({ where: { id, vehicle: { userId } } });
  },

  /** Insert a record. Ownership of the vehicle is checked in the service layer. */
  create(data: ServiceRecordInput) {
    return prisma.serviceRecord.create({
      data: {
        vehicleId: data.vehicleId,
        date: new Date(data.date),
        mileage: data.mileage,
        serviceType: data.serviceType,
        description: data.description,
        shopName: data.shopName || null,
        totalCost: data.totalCost,
      },
    });
  },

  /** Update a record if it belongs to the user; returns rows changed (0 or 1). */
  async updateForUser(id: string, userId: string, data: ServiceRecordInput) {
    const result = await prisma.serviceRecord.updateMany({
      where: { id, vehicle: { userId } },
      data: {
        vehicleId: data.vehicleId,
        date: new Date(data.date),
        mileage: data.mileage,
        serviceType: data.serviceType,
        description: data.description,
        shopName: data.shopName || null,
        totalCost: data.totalCost,
      },
    });
    return result.count;
  },

  /** Delete a record if it belongs to the user; returns rows deleted (0 or 1). */
  async deleteForUser(id: string, userId: string) {
    const result = await prisma.serviceRecord.deleteMany({ where: { id, vehicle: { userId } } });
    return result.count;
  },
};
