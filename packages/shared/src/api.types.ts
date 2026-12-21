/**
 * api.types.ts
 * ----------------------------------------------------------------------------
 * Shapes that are not tied to one entity: the standard error envelope, the
 * pagination wrapper, and the dashboard summary. Keeping them here means the
 * frontend and the services describe HTTP responses identically.
 */

import type { EngineType, ServiceType } from './enums';

/**
 * EVERY error from EVERY service comes back in this one shape. A single format
 * means the frontend has exactly one place that turns an error into a toast.
 */
export interface ApiError {
  error: {
    /** A stable machine-readable code, e.g. 'NOT_FOUND', 'VALIDATION_ERROR'. */
    code: string;
    /** A human-readable message safe to show the user. */
    message: string;
    /** Optional per-field messages for form validation errors. */
    fields?: Record<string, string>;
  };
}

/** A page of results for any list endpoint (e.g. the service history table). */
export interface Paginated<T> {
  items: T[];
  page: number; // 1-based current page
  pageSize: number; // how many items per page
  total: number; // total items across all pages
  totalPages: number; // ceil(total / pageSize)
}

/**
 * The payload returned by GET /api/dashboard/summary.
 * All of the aggregation (SUM, GROUP BY) is done in SQL by the core-service —
 * the frontend just renders these numbers, it never crunches raw records.
 */
export interface DashboardSummary {
  /** Headline stat cards. */
  totals: {
    totalSpend: number; // sum of every service cost in the range
    serviceCount: number; // how many services in the range
    averageCost: number; // totalSpend / serviceCount (0 if none)
    vehicleCount: number; // how many vehicles the user owns
  };

  /** Bar chart: total spend per vehicle. */
  spendByVehicle: Array<{
    vehicleId: string;
    label: string; // "VW Golf (demo car)"
    engineType: EngineType;
    total: number;
  }>;

  /** Donut chart: spend split across service categories. */
  spendByType: Array<{
    type: ServiceType;
    total: number;
  }>;

  /** Bar/line chart: spend per calendar month, oldest first. */
  spendOverTime: Array<{
    month: string; // "2025-03"
    total: number;
  }>;
}
