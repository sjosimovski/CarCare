/**
 * features/vehicles/vehicles.api.ts — typed calls to the vehicles endpoints.
 */

import type { Vehicle, VehicleInput } from '@carcare/shared';
import { api } from '../../lib/apiClient';

export const vehiclesApi = {
  list: () => api.get<{ items: Vehicle[] }>('/api/vehicles'),
  get: (id: string) => api.get<{ vehicle: Vehicle }>(`/api/vehicles/${id}`),
  create: (input: VehicleInput) => api.post<{ vehicle: Vehicle }>('/api/vehicles', input),
  update: (id: string, input: VehicleInput) => api.put<{ vehicle: Vehicle }>(`/api/vehicles/${id}`, input),
  remove: (id: string) => api.del<void>(`/api/vehicles/${id}`),
};
