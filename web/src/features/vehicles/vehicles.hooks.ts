/**
 * features/vehicles/vehicles.hooks.ts
 * ----------------------------------------------------------------------------
 * TanStack Query hooks for vehicles. Query hooks cache + auto-refetch data;
 * mutation hooks change data and then INVALIDATE the cache so lists refresh
 * automatically. Components use these hooks and never touch the api directly.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { VehicleInput } from '@carcare/shared';
import { vehiclesApi } from './vehicles.api';

// A stable key so every part of the app shares the same cached vehicle list.
const VEHICLES_KEY = ['vehicles'] as const;

/** Load the list of the user's vehicles. */
export function useVehicles() {
  return useQuery({
    queryKey: VEHICLES_KEY,
    queryFn: async () => (await vehiclesApi.list()).items,
  });
}

/** Load a single vehicle by id (for the detail page). */
export function useVehicle(id: string) {
  return useQuery({
    queryKey: ['vehicle', id],
    queryFn: async () => (await vehiclesApi.get(id)).vehicle,
    enabled: Boolean(id), // don't run until we actually have an id
  });
}

/** Create a vehicle, then refresh the list. */
export function useCreateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: VehicleInput) => vehiclesApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: VEHICLES_KEY }),
  });
}

/** Update a vehicle, then refresh the list + that vehicle. */
export function useUpdateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: VehicleInput }) => vehiclesApi.update(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: VEHICLES_KEY });
      qc.invalidateQueries({ queryKey: ['vehicle', id] });
    },
  });
}

/** Delete a vehicle, then refresh the list. */
export function useDeleteVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vehiclesApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: VEHICLES_KEY }),
  });
}
