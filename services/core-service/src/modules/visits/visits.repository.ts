/**
 * modules/visits/visits.repository.ts
 * ----------------------------------------------------------------------------
 * The visit counter is ONE row (id = 1). `upsert` creates it on the very first
 * visit and atomically adds 1 on every visit after that.
 */

import { prisma } from '../../common/lib/prisma.js';

const COUNTER_ID = 1;

export const visitsRepository = {
  /** Adds one visit and returns the new total. */
  async increment(): Promise<number> {
    const counter = await prisma.visitCounter.upsert({
      where: { id: COUNTER_ID },
      create: { id: COUNTER_ID, count: 1 },
      update: { count: { increment: 1 } },
    });
    return counter.count;
  },
};
