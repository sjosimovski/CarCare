/**
 * modules/dashboard/dashboard.service.ts
 * ----------------------------------------------------------------------------
 * Assembles the DashboardSummary the frontend charts render. It calls the
 * aggregation queries in parallel and stitches their results together, turning
 * Prisma Decimals into plain numbers and vehicleIds into friendly labels.
 */

import type { DashboardSummary, EngineType, ServiceType } from '@carcare/shared';
import { dashboardRepository, type DashboardFilter } from './dashboard.repository.js';

/** Decimal | null → a plain rounded-to-cents number. */
function money(value: { toString(): string } | null | undefined): number {
  if (value == null) return 0;
  return Number(value.toString());
}

export const dashboardService = {
  async getSummary(filter: DashboardFilter): Promise<DashboardSummary> {
    // Fire every aggregation at once — they are independent.
    const [totals, vehicleCount, byType, byVehicle, vehicles, overTime] = await Promise.all([
      dashboardRepository.totals(filter),
      dashboardRepository.vehicleCount(filter.userId),
      dashboardRepository.spendByType(filter),
      dashboardRepository.spendByVehicle(filter),
      dashboardRepository.vehiclesForLabels(filter.userId),
      dashboardRepository.spendOverTime(filter),
    ]);

    const totalSpend = money(totals._sum.totalCost);
    const serviceCount = totals._count;

    // Look up a readable label + engine type for each vehicleId.
    const vehicleMap = new Map(vehicles.map((v) => [v.id, v]));
    const labelFor = (id: string): { label: string; engineType: EngineType } => {
      const v = vehicleMap.get(id);
      if (!v) return { label: 'Unknown vehicle', engineType: 'PETROL' };
      const base = `${v.make} ${v.model}`;
      return { label: v.nickname ? `${base} (${v.nickname})` : base, engineType: v.engineType as EngineType };
    };

    return {
      totals: {
        totalSpend,
        serviceCount,
        // Average cost per service; guard against divide-by-zero.
        averageCost: serviceCount > 0 ? Math.round((totalSpend / serviceCount) * 100) / 100 : 0,
        vehicleCount,
      },

      spendByVehicle: byVehicle
        .map((row) => {
          const { label, engineType } = labelFor(row.vehicleId);
          return { vehicleId: row.vehicleId, label, engineType, total: money(row._sum.totalCost) };
        })
        // Biggest spender first — nicer to read in a bar chart.
        .sort((a, b) => b.total - a.total),

      spendByType: byType
        .map((row) => ({ type: row.serviceType as ServiceType, total: money(row._sum.totalCost) }))
        .sort((a, b) => b.total - a.total),

      // Raw query already returns totals as floats, oldest month first.
      spendOverTime: overTime.map((row) => ({ month: row.month, total: Number(row.total) })),
    };
  },
};
