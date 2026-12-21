/**
 * features/vehicles/VehiclesPage.tsx
 * ----------------------------------------------------------------------------
 * Lists the user's vehicles in a responsive grid and hosts the "Add vehicle"
 * dialog. Shows a skeleton while loading and a friendly empty state when the
 * user has no vehicles yet.
 */

import { useState } from 'react';
import { Car, Plus } from 'lucide-react';
import type { VehicleInput } from '@carcare/shared';
import { PageHeader } from '../../components/shared/PageHeader';
import { EmptyState } from '../../components/shared/EmptyState';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { useToast } from '../../components/ui/toast';
import { VehicleCard } from './VehicleCard';
import { VehicleForm } from './VehicleForm';
import { useCreateVehicle, useVehicles } from './vehicles.hooks';

export function VehiclesPage() {
  const { data: vehicles, isLoading } = useVehicles();
  const createVehicle = useCreateVehicle();
  const [formOpen, setFormOpen] = useState(false);
  const toast = useToast();

  function handleCreate(values: VehicleInput) {
    createVehicle.mutate(values, {
      onSuccess: () => {
        toast.success('Vehicle added');
        setFormOpen(false);
      },
      onError: () => toast.error('Could not add vehicle'),
    });
  }

  return (
    <div>
      <PageHeader
        title="Vehicles"
        subtitle="Your garage"
        action={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Add vehicle
          </Button>
        }
      />

      {isLoading ? (
        // Skeleton grid keeps the layout stable while loading.
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : !vehicles || vehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title="No vehicles yet"
          description="Add your first vehicle to start tracking its service history."
          action={
            <Button onClick={() => setFormOpen(true)}>
              <Plus className="h-4 w-4" />
              Add vehicle
            </Button>
          }
        />
      ) : (
        <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} />
          ))}
        </div>
      )}

      <VehicleForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleCreate}
        saving={createVehicle.isPending}
      />
    </div>
  );
}
