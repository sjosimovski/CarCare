/**
 * vehicle.schema.ts
 * ----------------------------------------------------------------------------
 * Validation + types for a Vehicle. Shared by the vehicle form on the frontend
 * and the vehicles module on the core-service.
 */

import { z } from 'zod';
import { engineTypeSchema, type EngineType } from './enums';

// The oldest car year we accept, and "next year" as the upper bound (people
// sometimes register a model-year car a few months early).
const OLDEST_YEAR = 1950;
const NEXT_YEAR = new Date().getFullYear() + 1;

/**
 * Fields the USER provides when creating or editing a vehicle.
 * (The id, userId and timestamps are added by the server, not the client.)
 */
export const vehicleInputSchema = z.object({
  make: z.string().trim().min(1, 'Make is required').max(40), // e.g. "Volkswagen"
  model: z.string().trim().min(1, 'Model is required').max(40), // e.g. "Golf"

  year: z
    .number({ invalid_type_error: 'Year must be a number' })
    .int('Year must be a whole number')
    .min(OLDEST_YEAR, `Year must be ${OLDEST_YEAR} or later`)
    .max(NEXT_YEAR, `Year cannot be after ${NEXT_YEAR}`),

  engineType: engineTypeSchema,

  // Mileage can never be negative. Stored in kilometres.
  currentMileage: z
    .number({ invalid_type_error: 'Mileage must be a number' })
    .int('Mileage must be a whole number')
    .min(0, 'Mileage cannot be negative'),

  // --- Optional "nice to have" fields ---
  // A friendly nickname ("Dad's car"). Optional, so we allow an empty string.
  nickname: z.string().trim().max(40).optional().or(z.literal('')),
  // Licence plate. Optional and free-text because formats differ by country.
  plate: z.string().trim().max(15).optional().or(z.literal('')),
});

/**
 * The full Vehicle as returned by the API — the user input PLUS the
 * server-managed fields.
 */
export const vehicleSchema = vehicleInputSchema.extend({
  id: z.string().uuid(),
  // The owner. There is intentionally NO relation to a User table here because
  // users live in a different service's database (see README). We just store
  // the id that came out of the verified JWT.
  userId: z.string().uuid(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type VehicleInput = z.infer<typeof vehicleInputSchema>;
export type Vehicle = z.infer<typeof vehicleSchema>;

// Re-export so callers can `import { EngineType } from '@carcare/shared'`.
export type { EngineType };
