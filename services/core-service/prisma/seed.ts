/**
 * prisma/seed.ts
 * ----------------------------------------------------------------------------
 * Seeds core_db with demo vehicles + service history for the SAME demo user
 * that the auth-service seed creates. Because the two databases are separate,
 * the link is the shared fixed UUID below (there is no foreign key).
 *
 * Idempotent: we delete this demo user's existing vehicles first, so re-running
 * never piles up duplicates.
 */

import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '../src/generated/prisma/index.js';

// Load the root .env (prisma/ → core-service/ → services/ → repo root) so the
// client knows CORE_DATABASE_URL. No-op in Docker (no .env file there).
config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)) });

const prisma = new PrismaClient();

// MUST match DEMO_USER_ID in services/auth-service/prisma/seed.ts.
const DEMO_USER_ID = '00000000-0000-0000-0000-000000000001';

async function main() {
  // Clear previous demo data (cascade removes the service records too).
  await prisma.vehicle.deleteMany({ where: { userId: DEMO_USER_ID } });

  // --- Vehicle 1: a petrol VW Golf with a few services ---
  const golf = await prisma.vehicle.create({
    data: {
      userId: DEMO_USER_ID,
      make: 'Volkswagen',
      model: 'Golf',
      year: 2016,
      engineType: 'PETROL',
      currentMileage: 158_000,
      nickname: 'Daily',
      plate: 'SK-1234-AB',
      serviceRecords: {
        create: [
          { date: new Date('2024-02-10'), mileage: 120_000, serviceType: 'OIL_CHANGE', description: 'Oil + filter change', shopName: 'AutoFix', totalCost: 55.0 },
          { date: new Date('2024-06-18'), mileage: 128_500, serviceType: 'BRAKES', description: 'Front brake pads + discs', shopName: 'AutoFix', totalCost: 180.0 },
          { date: new Date('2024-11-05'), mileage: 138_000, serviceType: 'TIRES', description: '4x winter tyres mounted', shopName: 'TyreWorld', totalCost: 320.0 },
          { date: new Date('2025-03-22'), mileage: 142_000, serviceType: 'INSPECTION', description: 'Annual inspection + service', shopName: 'VW Service', totalCost: 140.0 },
          // 2026
          { date: new Date('2026-01-17'), mileage: 146_500, serviceType: 'OIL_CHANGE', description: 'Oil and filter change', shopName: 'City Auto Service', totalCost: 62.0 },
          { date: new Date('2026-04-08'), mileage: 149_800, serviceType: 'TIRES', description: 'Seasonal tyre swap and balancing', shopName: 'Tyre Point', totalCost: 40.0 },
          { date: new Date('2026-07-22'), mileage: 154_200, serviceType: 'BRAKES', description: 'Front discs and pads replaced', shopName: 'Brake Masters', totalCost: 210.0 },
          { date: new Date('2026-10-30'), mileage: 158_000, serviceType: 'INSPECTION', description: 'Annual inspection and service', shopName: 'City Auto Service', totalCost: 145.0 },
        ],
      },
    },
  });

  // --- Vehicle 2: a diesel Škoda Octavia ---
  const octavia = await prisma.vehicle.create({
    data: {
      userId: DEMO_USER_ID,
      make: 'Škoda',
      model: 'Octavia',
      year: 2019,
      engineType: 'DIESEL',
      currentMileage: 112_000,
      nickname: 'Weekend',
      plate: 'SK-9876-CD',
      serviceRecords: {
        create: [
          { date: new Date('2024-04-02'), mileage: 80_000, serviceType: 'OIL_CHANGE', description: 'Oil service', shopName: 'DieselPro', totalCost: 70.0 },
          { date: new Date('2024-09-14'), mileage: 90_000, serviceType: 'FILTERS', description: 'Fuel + air + cabin filters', shopName: 'DieselPro', totalCost: 95.0 },
          { date: new Date('2025-01-20'), mileage: 98_000, serviceType: 'BATTERY', description: 'New battery', shopName: 'PartsPlus', totalCost: 120.0 },
          // 2026
          { date: new Date('2026-02-25'), mileage: 103_500, serviceType: 'OIL_CHANGE', description: 'Oil and filter change', shopName: 'City Auto Service', totalCost: 78.0 },
          { date: new Date('2026-06-11'), mileage: 107_200, serviceType: 'FILTERS', description: 'Air, cabin and fuel filters', shopName: 'City Auto Service', totalCost: 110.0 },
          { date: new Date('2026-09-19'), mileage: 110_800, serviceType: 'REPAIR', description: 'Front suspension bushings replaced', shopName: 'Brake Masters', totalCost: 265.0 },
          { date: new Date('2026-11-14'), mileage: 112_000, serviceType: 'TIRES', description: 'Winter tyres mounted', shopName: 'Tyre Point', totalCost: 340.0 },
        ],
      },
    },
  });

  console.log(`✅ Seeded demo vehicles: ${golf.make} ${golf.model}, ${octavia.make} ${octavia.model}`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
