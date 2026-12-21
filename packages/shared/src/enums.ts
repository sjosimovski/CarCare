/**
 * enums.ts
 * ----------------------------------------------------------------------------
 * Fixed sets of allowed values used across the whole system.
 *
 * We define them with Zod's `z.enum` ONCE here, then derive the TypeScript type
 * from the schema. That way the runtime validator and the compile-time type can
 * never disagree — there is exactly one definition.
 */

import { z } from 'zod';

/**
 * The kind of engine a vehicle has.
 * Used for filtering and for the little coloured badge on a vehicle card.
 */
export const engineTypeSchema = z.enum([
  'PETROL', // benzin
  'DIESEL', // dizel
  'HYBRID', // hibrid
  'ELECTRIC', // elektricno
  'LPG', // plin / TNG
]);

/** TypeScript union type: 'PETROL' | 'DIESEL' | ... derived from the schema. */
export type EngineType = z.infer<typeof engineTypeSchema>;

/**
 * The category of a service record. A fixed list keeps the dashboard's
 * "spend by type" chart meaningful (free-text would splinter into dozens of
 * near-duplicate labels). 'OTHER' is the escape hatch for anything unusual.
 */
export const serviceTypeSchema = z.enum([
  'OIL_CHANGE', // promena na maslo
  'TIRES', // gumi
  'BRAKES', // kocnici
  'INSPECTION', // tehnicki pregled / servis
  'BATTERY', // akumulator
  'FILTERS', // filteri
  'REPAIR', // popravka
  'REGISTRATION', // registracija (yearly)
  'OTHER', // drugo
]);

export type ServiceType = z.infer<typeof serviceTypeSchema>;

/**
 * Human-readable labels for the UI. The backend stores the stable enum key
 * (e.g. 'OIL_CHANGE'); the frontend shows the friendly label. Keeping labels
 * here means the two services and the web app all describe a type identically.
 */
export const ENGINE_TYPE_LABELS: Record<EngineType, string> = {
  PETROL: 'Petrol',
  DIESEL: 'Diesel',
  HYBRID: 'Hybrid',
  ELECTRIC: 'Electric',
  LPG: 'LPG',
};

export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  OIL_CHANGE: 'Oil change',
  TIRES: 'Tires',
  BRAKES: 'Brakes',
  INSPECTION: 'Inspection',
  BATTERY: 'Battery',
  FILTERS: 'Filters',
  REPAIR: 'Repair',
  REGISTRATION: 'Registration',
  OTHER: 'Other',
};
