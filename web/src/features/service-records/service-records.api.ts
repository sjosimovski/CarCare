/**
 * features/service-records/service-records.api.ts
 * ----------------------------------------------------------------------------
 * Typed calls to the service-records endpoints, including the list filters.
 */

import type { Paginated, ServiceRecord, ServiceRecordInput, ServiceType } from '@carcare/shared';
import { api } from '../../lib/apiClient';

/** Filters accepted by the history list (all optional). */
export interface ServiceRecordFilters {
  vehicleId?: string;
  serviceType?: ServiceType;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

/** Build a ?query=string from the filters, skipping empty values. */
function toQuery(filters: ServiceRecordFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  const s = params.toString();
  return s ? `?${s}` : '';
}

export const serviceRecordsApi = {
  list: (filters: ServiceRecordFilters = {}) =>
    api.get<Paginated<ServiceRecord>>(`/api/service-records${toQuery(filters)}`),
  create: (input: ServiceRecordInput) => api.post<{ record: ServiceRecord }>('/api/service-records', input),
  update: (id: string, input: ServiceRecordInput) =>
    api.put<{ record: ServiceRecord }>(`/api/service-records/${id}`, input),
  remove: (id: string) => api.del<void>(`/api/service-records/${id}`),
};
