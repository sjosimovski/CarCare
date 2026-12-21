/**
 * index.ts — the public entry point of @carcare/shared.
 * ----------------------------------------------------------------------------
 * Everything the services and the web app are allowed to import is re-exported
 * from here, so callers write:
 *
 *     import { vehicleInputSchema, type Vehicle } from '@carcare/shared';
 *
 * and never reach into individual files. One front door = easy to refactor.
 *
 * NOTE on import extensions: imports here are written WITHOUT a file extension.
 * This resolves cleanly in all three consumers — the tsx-run backend services,
 * the Vite-built frontend, and the TypeScript type-checker.
 */

export * from './enums';
export * from './auth.schema';
export * from './vehicle.schema';
export * from './service-record.schema';
export * from './api.types';
