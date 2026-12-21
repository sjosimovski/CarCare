/**
 * tests/unit/vehicles.service.test.ts
 * ----------------------------------------------------------------------------
 * UNIT tests for the vehicles service (src/modules/vehicles/vehicles.service.ts),
 * focused on the ownership rule: a user must never see or change another
 * user's vehicle. This is the most important rule in the whole app.
 *
 * The repository (database layer) is mocked, so no real database is needed.
 * Each test follows Arrange → Act → Assert.
 * Run with:  npm test
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { vehiclesService } from '../../src/modules/vehicles/vehicles.service.js';
import { vehiclesRepository } from '../../src/modules/vehicles/vehicles.repository.js';

// Replace the repository with fake functions we control.
// (The path must point at the same file the service imports.)
vi.mock('../../src/modules/vehicles/vehicles.repository.js', () => ({
  vehiclesRepository: {
    findAllByUser: vi.fn(),
    findByIdForUser: vi.fn(),
    create: vi.fn(),
    updateForUser: vi.fn(),
    deleteForUser: vi.fn(),
    updateMileage: vi.fn(),
  },
}));

describe('vehiclesService.getById', () => {
  beforeEach(() => vi.clearAllMocks());

  it('throws 404 when the vehicle is not found or not owned by the user', async () => {
    // Repository returns null when the id isn't this user's.
    vi.mocked(vehiclesRepository.findByIdForUser).mockResolvedValue(null);

    await expect(vehiclesService.getById('user-1', 'someone-elses-car')).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('returns the vehicle when it belongs to the user', async () => {
    vi.mocked(vehiclesRepository.findByIdForUser).mockResolvedValue({
      id: 'car-1',
      userId: 'user-1',
      make: 'VW',
      model: 'Golf',
      year: 2016,
      engineType: 'PETROL',
      currentMileage: 100000,
      nickname: null,
      plate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);

    const vehicle = await vehiclesService.getById('user-1', 'car-1');
    expect(vehicle.make).toBe('VW');
    // null nickname should be serialised to an empty string for the API.
    expect(vehicle.nickname).toBe('');
  });
});

describe('vehiclesService.update', () => {
  beforeEach(() => vi.clearAllMocks());

  it('throws 404 when updating a vehicle the user does not own', async () => {
    // updateForUser returns 0 rows changed → not owned.
    vi.mocked(vehiclesRepository.updateForUser).mockResolvedValue(0);

    await expect(
      vehiclesService.update('user-1', 'car-x', {
        make: 'VW',
        model: 'Golf',
        year: 2016,
        engineType: 'PETROL',
        currentMileage: 100000,
      }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});
