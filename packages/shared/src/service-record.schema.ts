/**
 * service-record.schema.ts
 * ----------------------------------------------------------------------------
 * Validation + types for a ServiceRecord — one entry in a vehicle's service
 * history (an oil change, a brake repair, an inspection, ...).
 */

import { z } from 'zod';
import { serviceTypeSchema } from './enums';

/**
 * Fields the user fills in when logging a service.
 */
export const serviceRecordInputSchema = z.object({
  // Which vehicle this service belongs to.
  vehicleId: z.string().uuid('A vehicle must be selected'),

  // The date the service happened. Sent as an ISO string ("2025-03-14").
  // We reject dates in the future — you cannot service a car tomorrow.
  date: z
    .string()
    .refine((value) => !Number.isNaN(Date.parse(value)), 'Enter a valid date')
    .refine((value) => Date.parse(value) <= Date.now(), 'Date cannot be in the future'),

  // Odometer reading at the time of service, in kilometres.
  mileage: z
    .number({ invalid_type_error: 'Mileage must be a number' })
    .int('Mileage must be a whole number')
    .min(0, 'Mileage cannot be negative'),

  serviceType: serviceTypeSchema,

  // Free-text description of the work done. Required so the history is useful.
  description: z.string().trim().min(1, 'Describe what was done').max(500),

  // Where it was done (garage / shop name). Optional.
  shopName: z.string().trim().max(80).optional().or(z.literal('')),

  // Total cost. Money is handled as a number here but stored as an exact
  // DECIMAL in the database (never a float — floats lose cents).
  totalCost: z
    .number({ invalid_type_error: 'Cost must be a number' })
    .min(0, 'Cost cannot be negative')
    // Reject fractions smaller than a cent (e.g. 12.999).
    .refine((n) => Number.isInteger(Math.round(n * 100)), 'Max two decimal places'),
});

/** Full ServiceRecord as returned by the API. */
export const serviceRecordSchema = serviceRecordInputSchema.extend({
  id: z.string().uuid(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ServiceRecordInput = z.infer<typeof serviceRecordInputSchema>;
export type ServiceRecord = z.infer<typeof serviceRecordSchema>;
