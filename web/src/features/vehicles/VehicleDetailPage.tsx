/**
 * features/vehicles/VehicleDetailPage.tsx
 * ----------------------------------------------------------------------------
 * One vehicle in full: header with edit/delete, three stat tiles, and the
 * vehicle's service timeline with add/edit/delete. Pulls the vehicle and its
 * records (filtered by vehicleId) and ties together several hooks + dialogs.
 */

import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Plus, Trash2, Wrench } from 'lucide-react';
import {
  ENGINE_TYPE_LABELS,
  type ServiceRecord,
  type ServiceRecordInput,
  type VehicleInput,
} from '@carcare/shared';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { EmptyState } from '../../components/shared/EmptyState';
import { ConfirmDialog } from '../../components/shared/ConfirmDialog';
import { useToast } from '../../components/ui/toast';
import { formatDate, formatMileage, formatMoney } from '../../lib/formatters';
import { VehicleForm } from './VehicleForm';
import { useDeleteVehicle, useUpdateVehicle, useVehicle } from './vehicles.hooks';
import { ServiceForm } from '../service-records/ServiceForm';
import { ServiceTimeline } from '../service-records/ServiceTimeline';
import {
  useCreateServiceRecord,
  useDeleteServiceRecord,
  useServiceRecords,
  useUpdateServiceRecord,
} from '../service-records/service-records.hooks';

export function VehicleDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const { data: vehicle, isLoading } = useVehicle(id);
  // All records for this one vehicle (large page size = effectively all).
  const { data: recordsPage } = useServiceRecords({ vehicleId: id, pageSize: 100 });
  const records = recordsPage?.items ?? [];

  const updateVehicle = useUpdateVehicle();
  const deleteVehicle = useDeleteVehicle();
  const createRecord = useCreateServiceRecord();
  const updateRecord = useUpdateServiceRecord();
  const deleteRecord = useDeleteServiceRecord();

  // Dialog state.
  const [editVehicleOpen, setEditVehicleOpen] = useState(false);
  const [deleteVehicleOpen, setDeleteVehicleOpen] = useState(false);
  const [serviceFormOpen, setServiceFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ServiceRecord | undefined>();
  const [deletingRecordId, setDeletingRecordId] = useState<string | null>(null);

  if (isLoading) return <Skeleton className="h-96" />;
  if (!vehicle) {
    return (
      <EmptyState icon={Wrench} title="Vehicle not found" description="It may have been deleted." />
    );
  }

  // --- Derived stat-tile values ---
  const totalSpent = records.reduce((sum, r) => sum + r.totalCost, 0);
  const lastServiceDate = records[0]?.date; // list is newest-first from the API

  // --- Handlers ---
  function saveVehicle(values: VehicleInput) {
    updateVehicle.mutate(
      { id, input: values },
      {
        onSuccess: () => {
          toast.success('Vehicle updated');
          setEditVehicleOpen(false);
        },
        onError: () => toast.error('Could not update vehicle'),
      },
    );
  }

  function removeVehicle() {
    deleteVehicle.mutate(id, {
      onSuccess: () => {
        toast.success('Vehicle deleted');
        navigate('/vehicles');
      },
      onError: () => toast.error('Could not delete vehicle'),
    });
  }

  function saveService(values: ServiceRecordInput) {
    const onDone = {
      onSuccess: () => {
        toast.success(editingRecord ? 'Service updated' : 'Service added');
        setServiceFormOpen(false);
        setEditingRecord(undefined);
      },
      onError: () => toast.error('Could not save service'),
    };
    if (editingRecord) updateRecord.mutate({ id: editingRecord.id, input: values }, onDone);
    else createRecord.mutate(values, onDone);
  }

  function removeService() {
    if (!deletingRecordId) return;
    deleteRecord.mutate(deletingRecordId, {
      onSuccess: () => {
        toast.success('Service deleted');
        setDeletingRecordId(null);
      },
      onError: () => toast.error('Could not delete service'),
    });
  }

  return (
    <div>
      {/* Back link */}
      <button
        onClick={() => navigate('/vehicles')}
        className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to vehicles
      </button>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">
              {vehicle.make} {vehicle.model}
            </h1>
            <Badge tone="primary">{ENGINE_TYPE_LABELS[vehicle.engineType]}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {vehicle.year}
            {vehicle.nickname ? ` · ${vehicle.nickname}` : ''}
            {vehicle.plate ? ` · ${vehicle.plate}` : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setEditVehicleOpen(true)}>
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
          <Button variant="destructive" onClick={() => setDeleteVehicleOpen(true)}>
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Stat tiles */}
      <div className="stagger mb-8 grid gap-4 sm:grid-cols-3">
        <StatTile label="Current mileage" value={formatMileage(vehicle.currentMileage)} />
        <StatTile label="Total spent" value={formatMoney(totalSpent)} />
        <StatTile label="Services logged" value={String(records.length)} />
      </div>

      {/* Service history */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Service history</h2>
        <Button
          onClick={() => {
            setEditingRecord(undefined);
            setServiceFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add service
        </Button>
      </div>

      {records.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No services logged"
          description="Add this vehicle's first service to start its history."
        />
      ) : (
        <Card>
          <CardContent className="pt-5">
            <ServiceTimeline
              records={records}
              onEdit={(r) => {
                setEditingRecord(r);
                setServiceFormOpen(true);
              }}
              onDelete={(rid) => setDeletingRecordId(rid)}
            />
            {lastServiceDate && (
              <p className="mt-4 text-xs text-muted-foreground">Last service: {formatDate(lastServiceDate)}</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Dialogs */}
      <VehicleForm
        open={editVehicleOpen}
        onClose={() => setEditVehicleOpen(false)}
        onSubmit={saveVehicle}
        initial={vehicle}
        saving={updateVehicle.isPending}
      />

      {serviceFormOpen && (
        <ServiceForm
          open={serviceFormOpen}
          onClose={() => {
            setServiceFormOpen(false);
            setEditingRecord(undefined);
          }}
          onSubmit={saveService}
          vehicles={[vehicle]}
          lockedVehicleId={vehicle.id}
          initial={editingRecord}
          saving={createRecord.isPending || updateRecord.isPending}
        />
      )}

      <ConfirmDialog
        open={deleteVehicleOpen}
        onClose={() => setDeleteVehicleOpen(false)}
        onConfirm={removeVehicle}
        title="Delete vehicle?"
        message="This deletes the vehicle and ALL of its service records. This cannot be undone."
        loading={deleteVehicle.isPending}
      />

      <ConfirmDialog
        open={deletingRecordId !== null}
        onClose={() => setDeletingRecordId(null)}
        onConfirm={removeService}
        title="Delete service record?"
        message="This permanently removes this service record."
        loading={deleteRecord.isPending}
      />
    </div>
  );
}

/** A small labelled statistic box. */
function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-5 transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-primary/35">
      <CardContent className="p-0">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="mt-2 text-3xl font-semibold tracking-tight tnum">{value}</p>
      </CardContent>
    </Card>
  );
}
