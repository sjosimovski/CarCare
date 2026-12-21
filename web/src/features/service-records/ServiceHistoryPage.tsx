/**
 * features/service-records/ServiceHistoryPage.tsx
 * ----------------------------------------------------------------------------
 * The full service history across all vehicles: a filterable, paginated table
 * with add / edit / delete. Demonstrates wiring filter state → query hook →
 * table, and mutations with toasts + confirm dialog.
 */

import { useState } from 'react';
import { Plus, Wrench, Pencil, Trash2 } from 'lucide-react';
import {
  SERVICE_TYPE_LABELS,
  serviceTypeSchema,
  type ServiceRecord,
  type ServiceRecordInput,
  type ServiceType,
} from '@carcare/shared';
import { PageHeader } from '../../components/shared/PageHeader';
import { EmptyState } from '../../components/shared/EmptyState';
import { ConfirmDialog } from '../../components/shared/ConfirmDialog';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Select } from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { useToast } from '../../components/ui/toast';
import { formatDate, formatMileage, formatMoney } from '../../lib/formatters';
import { useVehicles } from '../vehicles/vehicles.hooks';
import { ServiceForm } from './ServiceForm';
import {
  useCreateServiceRecord,
  useDeleteServiceRecord,
  useServiceRecords,
  useUpdateServiceRecord,
} from './service-records.hooks';

export function ServiceHistoryPage() {
  // --- Filter state ---
  const [vehicleId, setVehicleId] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [page, setPage] = useState(1);

  // --- Dialog state ---
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceRecord | undefined>();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const toast = useToast();
  const { data: vehicles = [] } = useVehicles();
  const { data, isLoading } = useServiceRecords({
    vehicleId: vehicleId || undefined,
    serviceType: (serviceType || undefined) as ServiceType | undefined,
    page,
    pageSize: 10,
  });

  const createRecord = useCreateServiceRecord();
  const updateRecord = useUpdateServiceRecord();
  const deleteRecord = useDeleteServiceRecord();

  // Dropdown option lists.
  const vehicleOptions = vehicles.map((v) => ({ value: v.id, label: `${v.make} ${v.model}` }));
  const typeOptions = serviceTypeSchema.options.map((t) => ({ value: t, label: SERVICE_TYPE_LABELS[t] }));

  function handleSubmit(values: ServiceRecordInput) {
    const onDone = {
      onSuccess: () => {
        toast.success(editing ? 'Service updated' : 'Service added');
        setFormOpen(false);
        setEditing(undefined);
      },
      onError: () => toast.error('Could not save service'),
    };
    if (editing) updateRecord.mutate({ id: editing.id, input: values }, onDone);
    else createRecord.mutate(values, onDone);
  }

  function handleDelete() {
    if (!deletingId) return;
    deleteRecord.mutate(deletingId, {
      onSuccess: () => {
        toast.success('Service deleted');
        setDeletingId(null);
      },
      onError: () => toast.error('Could not delete service'),
    });
  }

  const records = data?.items ?? [];

  return (
    <div>
      <PageHeader
        title="Service History"
        subtitle="Every service and repair across your vehicles"
        action={
          <Button
            onClick={() => {
              setEditing(undefined);
              setFormOpen(true);
            }}
            disabled={vehicles.length === 0}
          >
            <Plus className="h-4 w-4" />
            Add service
          </Button>
        }
      />

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-3">
        <Select
          options={vehicleOptions}
          placeholder="All vehicles"
          value={vehicleId}
          onChange={(e) => {
            setVehicleId(e.target.value);
            setPage(1); // reset to first page when a filter changes
          }}
          className="w-48"
        />
        <Select
          options={typeOptions}
          placeholder="All types"
          value={serviceType}
          onChange={(e) => {
            setServiceType(e.target.value);
            setPage(1);
          }}
          className="w-44"
        />
      </div>

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : records.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No service records"
          description={
            vehicles.length === 0
              ? 'Add a vehicle first, then log its services here.'
              : 'No services match your filters yet.'
          }
        />
      ) : (
        <Card className="animate-fade-up overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/50 text-left text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Vehicle</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Description</th>
                  <th className="px-4 py-3 text-right font-medium">Mileage</th>
                  <th className="px-4 py-3 text-right font-medium">Cost</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {records.map((r) => {
                  const vehicle = vehicles.find((v) => v.id === r.vehicleId);
                  return (
                    <tr key={r.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="whitespace-nowrap px-4 py-3 tnum">{formatDate(r.date)}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {vehicle ? `${vehicle.make} ${vehicle.model}` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone="muted">{SERVICE_TYPE_LABELS[r.serviceType]}</Badge>
                      </td>
                      <td className="max-w-xs truncate px-4 py-3">{r.description}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right tnum">{formatMileage(r.mileage)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium tnum">
                        {formatMoney(r.totalCost)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Edit"
                            onClick={() => {
                              setEditing(r);
                              setFormOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => setDeletingId(r.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4 text-sm">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-muted-foreground">
            Page {data.page} of {data.totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}

      {/* Add / edit dialog */}
      {formOpen && (
        <ServiceForm
          open={formOpen}
          onClose={() => {
            setFormOpen(false);
            setEditing(undefined);
          }}
          onSubmit={handleSubmit}
          vehicles={vehicles}
          initial={editing}
          saving={createRecord.isPending || updateRecord.isPending}
        />
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        open={deletingId !== null}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete service record?"
        message="This permanently removes this service record. This cannot be undone."
        loading={deleteRecord.isPending}
      />
    </div>
  );
}
