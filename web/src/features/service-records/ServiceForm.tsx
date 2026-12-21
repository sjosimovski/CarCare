/**
 * features/service-records/ServiceForm.tsx
 * ----------------------------------------------------------------------------
 * Create/edit form for a service record, in a dialog. Needs the list of
 * vehicles so the user can pick which car the service belongs to. When opened
 * from a vehicle's page, that vehicle is pre-selected via `lockedVehicleId`.
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  SERVICE_TYPE_LABELS,
  serviceRecordInputSchema,
  serviceTypeSchema,
  type ServiceRecord,
  type ServiceRecordInput,
  type Vehicle,
} from '@carcare/shared';
import { Dialog } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Label, FieldError } from '../../components/ui/label';

const serviceTypeOptions = serviceTypeSchema.options.map((value) => ({ value, label: SERVICE_TYPE_LABELS[value] }));

export function ServiceForm({
  open,
  onClose,
  onSubmit,
  vehicles,
  initial,
  lockedVehicleId,
  saving,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: ServiceRecordInput) => void;
  vehicles: Vehicle[];
  initial?: ServiceRecord;
  lockedVehicleId?: string;
  saving: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ServiceRecordInput>({
    resolver: zodResolver(serviceRecordInputSchema),
    defaultValues: initial
      ? { ...initial }
      : {
          vehicleId: lockedVehicleId ?? vehicles[0]?.id ?? '',
          date: new Date().toISOString().slice(0, 10), // default to today
          serviceType: 'OIL_CHANGE',
        },
  });

  const vehicleOptions = vehicles.map((v) => ({
    value: v.id,
    label: `${v.make} ${v.model}${v.nickname ? ` (${v.nickname})` : ''}`,
  }));

  return (
    <Dialog open={open} onClose={onClose} title={initial ? 'Edit service' : 'Add service'}>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <div>
          <Label htmlFor="vehicleId">Vehicle</Label>
          <Select
            id="vehicleId"
            options={vehicleOptions}
            {...register('vehicleId')}
            // When locked to a vehicle (opened from its page), prevent changing it.
            disabled={Boolean(lockedVehicleId)}
            className="mt-1.5"
          />
          <FieldError message={errors.vehicleId?.message} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="date">Date</Label>
            {/*
              A native date field: you can TYPE the date (day/month/year
              segments) and also CHOOSE from the calendar. We open the calendar
              when the field is clicked (showPicker), not only from the tiny
              icon, so picking is easier — typing still works as normal.
            */}
            <Input
              id="date"
              type="date"
              onClick={(e) => {
                try {
                  (e.currentTarget as HTMLInputElement).showPicker?.();
                } catch {
                  /* some browsers only allow showPicker from the icon — ignore */
                }
              }}
              {...register('date')}
              className="mt-1.5"
            />
            <FieldError message={errors.date?.message} />
          </div>
          <div>
            <Label htmlFor="serviceType">Type</Label>
            <Select id="serviceType" options={serviceTypeOptions} {...register('serviceType')} className="mt-1.5" />
            <FieldError message={errors.serviceType?.message} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="mileage">Mileage (km)</Label>
            <Input id="mileage" type="number" {...register('mileage', { valueAsNumber: true })} className="mt-1.5" />
            <FieldError message={errors.mileage?.message} />
          </div>
          <div>
            <Label htmlFor="totalCost">Total cost</Label>
            <Input
              id="totalCost"
              type="number"
              step="0.01"
              {...register('totalCost', { valueAsNumber: true })}
              className="mt-1.5"
            />
            <FieldError message={errors.totalCost?.message} />
          </div>
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Input id="description" placeholder="Oil + filter change" {...register('description')} className="mt-1.5" />
          <FieldError message={errors.description?.message} />
        </div>

        <div>
          <Label htmlFor="shopName">Shop (optional)</Label>
          <Input id="shopName" placeholder="AutoFix" {...register('shopName')} className="mt-1.5" />
          <FieldError message={errors.shopName?.message} />
        </div>

        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : initial ? 'Save changes' : 'Add service'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
