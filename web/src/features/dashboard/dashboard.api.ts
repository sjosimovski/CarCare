/**
 * features/dashboard/dashboard.api.ts — fetch the dashboard summary.
 */

import type { DashboardSummary } from '@carcare/shared';
import { api } from '../../lib/apiClient';

export interface DashboardFilters {
  vehicleId?: string;
  from?: string;
  to?: string;
}

function toQuery(filters: DashboardFilters): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (v) params.set(k, v);
  const s = params.toString();
  return s ? `?${s}` : '';
}

export const dashboardApi = {
  summary: (filters: DashboardFilters = {}) =>
    api.get<DashboardSummary>(`/api/dashboard/summary${toQuery(filters)}`),
};
