/**
 * modules/dashboard/dashboard.repository.ts
 * ----------------------------------------------------------------------------
 * All the dashboard's aggregation runs HERE, in the database, using SQL
 * GROUP BY / SUM. The frontend never receives raw records to add up — it gets
 * finished totals. That is far faster and is the right place for aggregation.
 */

import { Prisma } from '../../generated/prisma/index.js';
import { prisma } from '../../common/lib/prisma.js';

export interface DashboardFilter {
  userId: string;
  vehicleId?: string;
  from?: Date;
  to?: Date;
}

/** Shared WHERE clause (Prisma query-builder style) for the typed queries. */
function whereFor(filter: DashboardFilter): Prisma.ServiceRecordWhereInput {
  return {
    vehicle: { userId: filter.userId },
    ...(filter.vehicleId ? { vehicleId: filter.vehicleId } : {}),
    ...(filter.from || filter.to
      ? { date: { ...(filter.from ? { gte: filter.from } : {}), ...(filter.to ? { lte: filter.to } : {}) } }
      : {}),
  };
}

export const dashboardRepository = {
  /** Count + sum of all matching service records (the headline numbers). */
  totals(filter: DashboardFilter) {
    return prisma.serviceRecord.aggregate({
      where: whereFor(filter),
      _sum: { totalCost: true },
      _count: true,
    });
  },

  /** How many vehicles the user owns (not affected by the date filter). */
  vehicleCount(userId: string) {
    return prisma.vehicle.count({ where: { userId } });
  },

  /** Spend grouped by service category. */
  spendByType(filter: DashboardFilter) {
    return prisma.serviceRecord.groupBy({
      by: ['serviceType'],
      where: whereFor(filter),
      _sum: { totalCost: true },
    });
  },

  /** Spend grouped by vehicle id. */
  spendByVehicle(filter: DashboardFilter) {
    return prisma.serviceRecord.groupBy({
      by: ['vehicleId'],
      where: whereFor(filter),
      _sum: { totalCost: true },
    });
  },

  /** The user's vehicles, used to turn vehicleIds into readable labels. */
  vehiclesForLabels(userId: string) {
    return prisma.vehicle.findMany({
      where: { userId },
      select: { id: true, make: true, model: true, nickname: true, engineType: true },
    });
  },

  /**
   * Spend per calendar month. Prisma's typed groupBy cannot truncate a date to
   * its month, so we use a raw query. Every value is passed through a tagged
   * template (${...}), which Prisma parameterises — so there is NO risk of SQL
   * injection even though we are writing SQL by hand.
   *
   * `Prisma.empty` is a no-op fragment used when an optional filter is absent.
   */
  async spendOverTime(filter: DashboardFilter): Promise<Array<{ month: string; total: number }>> {
    const vehicleCond = filter.vehicleId ? Prisma.sql`AND sr."vehicleId" = ${filter.vehicleId}` : Prisma.empty;
    const fromCond = filter.from ? Prisma.sql`AND sr."date" >= ${filter.from}` : Prisma.empty;
    const toCond = filter.to ? Prisma.sql`AND sr."date" <= ${filter.to}` : Prisma.empty;

    return prisma.$queryRaw<Array<{ month: string; total: number }>>`
      SELECT to_char(date_trunc('month', sr."date"), 'YYYY-MM') AS month,
             SUM(sr."totalCost")::float8 AS total
      FROM "ServiceRecord" sr
      JOIN "Vehicle" v ON v."id" = sr."vehicleId"
      WHERE v."userId" = ${filter.userId}
        ${vehicleCond}
        ${fromCond}
        ${toCond}
      GROUP BY 1
      ORDER BY 1 ASC
    `;
  },
};
