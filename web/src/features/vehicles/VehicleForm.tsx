/**
 * features/vehicles/VehicleForm.tsx
 * ----------------------------------------------------------------------------
 * The create/edit form for a vehicle, rendered inside a Dialog. The same form
 * handles both "add" (no `initial`) and "edit" (`initial` provided). It
 * validates with vehicleInputSchema from the shared package.
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ENGINE_TYPE_LABELS, engineTypeSchema, vehicleInputSchema, type Vehicle, type VehicleInput } from '@carcare/shared';
import { Dialog } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Label, FieldError } from '../../components/ui/label';

// Turn the enum + labels into the {value,label} options the Select expects.
const engineOptions = engineTypeSchema.options.map((value) => ({ value, label: ENGINE_TYPE_LABELS[value] }));

// Years offered in the "Year" dropdown: this year down to 1980, newest first.
// Backed by a <datalist>, so the field lets you EITHER type a year freely OR
// pick one from the list — and older years are still accepted by typing.
const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: CURRENT_YEAR - 1980 + 1 }, (_, i) => CURRENT_YEAR - i);

export function VehicleForm({
  open,
  onClose,
  onSubmit,
  initial,
  saving,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: VehicleInput) => void;
  initial?: Vehicle; // present when editing
  saving: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VehicleInput>({
    resolver: zodResolver(vehicleInputSchema),
    // Pre-fill when editing; sensible blanks when adding.
    defaultValues: initial
      ? {
          make: initial.make,
          model: initial.model,
          year: initial.year,
          engineType: initial.engineType,
          currentMileage: initial.currentMileage,
          nickname: initial.nickname,
          plate: initial.plate,
        }
      : { engineType: 'PETROL' },
  });

  return (
    <Dialog open={open} onClose={onClose} title={initial ? 'Edit vehicle' : 'Add vehicle'}>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="make">Make</Label>
            <Input id="make" placeholder="Volkswagen" {...register('make')} className="mt-1.5" />
            <FieldError message={errors.make?.message} />
          </div>
          <div>
            <Label htmlFor="model">Model</Label>
            <Input id="model" placeholder="Golf" {...register('model')} className="mt-1.5" />
            <FieldError message={errors.model?.message} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="year">Year</Label>
            {/*
              A type-or-pick combo: `list` attaches the <datalist> below, which
              gives a dropdown of recent years, while still letting you type any
              year. inputMode="numeric" shows the number keypad on mobile.
              valueAsNumber makes react-hook-form hand us a number, not a string.
            */}
            <Input
              id="year"
              type="text"
              inputMode="numeric"
              list="year-options"
              placeholder="2016"
              {...register('year', { valueAsNumber: true })}
              className="mt-1.5"
            />
            <datalist id="year-options">
              {YEAR_OPTIONS.map((y) => (
                <option key={y} value={y} />
              ))}
            </datalist>
            <FieldError message={errors.year?.message} />
          </div>
          <div>
            <Label htmlFor="engineType">Engine</Label>
            <Select id="engineType" options={engineOptions} {...register('engineType')} className="mt-1.5" />
            <FieldError message={errors.engineType?.message} />
          </div>
        </div>

        <div>
          <Label htmlFor="currentMileage">Current mileage (km)</Label>
          <Input
            id="currentMileage"
            type="number"
            {...register('currentMileage', { valueAsNumber: true })}
            className="mt-1.5"
          />
          <FieldError message={errors.currentMileage?.message} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="nickname">Nickname (optional)</Label>
            <Input id="nickname" placeholder="Daily" {...register('nickname')} className="mt-1.5" />
            <FieldError message={errors.nickname?.message} />
          </div>
          <div>
            <Label htmlFor="plate">Plate (optional)</Label>
            <Input id="plate" placeholder="SK-1234-AB" {...register('plate')} className="mt-1.5" />
            <FieldError message={errors.plate?.message} />
          </div>
        </div>

        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : initial ? 'Save changes' : 'Add vehicle'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
