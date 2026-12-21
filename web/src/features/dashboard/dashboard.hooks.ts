/**
 * features/dashboard/dashboard.hooks.ts — query hook for the dashboard summary.
 */

import { useQuery } from '@tanstack/react-query';
import { dashboardApi, type DashboardFilters } from './dashboard.api';

export function useDashboardSummary(filters: DashboardFilters) {
  return useQuery({
    // Filters are in the key so each filter combination is cached separately.
    queryKey: ['dashboard', filters],
    queryFn: () => dashboardApi.summary(filters),
  });
}
