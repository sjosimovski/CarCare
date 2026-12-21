/**
 * features/service-records/service-records.hooks.ts
 * ----------------------------------------------------------------------------
 * TanStack Query hooks for service records. Mutations invalidate BOTH the
 * records cache and the vehicles + dashboard caches, because adding a service
 * can change a vehicle's mileage and the dashboard totals.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ServiceRecordInput } from '@carcare/shared';
import { serviceRecordsApi, type ServiceRecordFilters } from './service-records.api';

/** List records with the given filters. The filters are part of the query key,
 *  so changing a filter fetches (and caches) that specific combination. */
export function useServiceRecords(filters: ServiceRecordFilters) {
  return useQuery({
    queryKey: ['service-records', filters],
    queryFn: () => serviceRecordsApi.list(filters),
  });
}

/** Invalidate everything a service change can affect. */
function useInvalidateRelated() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ['service-records'] });
    qc.invalidateQueries({ queryKey: ['vehicles'] });
    qc.invalidateQueries({ queryKey: ['vehicle'] });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
  };
}

export function useCreateServiceRecord() {
  const invalidate = useInvalidateRelated();
  return useMutation({
    mutationFn: (input: ServiceRecordInput) => serviceRecordsApi.create(input),
    onSuccess: invalidate,
  });
}

export function useUpdateServiceRecord() {
  const invalidate = useInvalidateRelated();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ServiceRecordInput }) => serviceRecordsApi.update(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteServiceRecord() {
  const invalidate = useInvalidateRelated();
  return useMutation({
    mutationFn: (id: string) => serviceRecordsApi.remove(id),
    onSuccess: invalidate,
  });
}
