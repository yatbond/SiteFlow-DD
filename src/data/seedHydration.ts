// ============================================================
// Seed Data Hydration — populate Dexie on first run / offline fallback
// ============================================================

import { db } from '../db/dexie';
import { seedTrades, seedLaborRoles, seedPlantCatalog, seedConstraints, seedWeatherOptions, seedSites } from './seedData';

const SEED_VERSION = 1;

/**
 * Hydrate Dexie with seed data on first run.
 * Only populates if the local table is empty (first install or after clear).
 * Safe to call multiple times — idempotent.
 */
export async function hydrateSeedData(): Promise<void> {
  const config = db.config;
  const seeded = await config.get('seed_version');

  if (seeded?.value === SEED_VERSION) {
    return; // Already seeded
  }

  console.log('[SiteFlow] Hydrating seed data (v' + SEED_VERSION + ')...');

  try {
    // Only populate empty tables (don't overwrite Firestore-synced data)
    const tradeCount = await db.trades.count();
    if (tradeCount === 0) {
      await db.trades.bulkPut(seedTrades);
    }

    const laborCount = await db.laborRoles.count();
    if (laborCount === 0) {
      await db.laborRoles.bulkPut(seedLaborRoles);
    }

    const plantCount = await db.plantCatalog.count();
    if (plantCount === 0) {
      await db.plantCatalog.bulkPut(seedPlantCatalog);
    }

    const constraintCount = await db.constraints.count();
    if (constraintCount === 0) {
      await db.constraints.bulkPut(seedConstraints);
    }

    const weatherCount = await db.weatherOptions.count();
    if (weatherCount === 0) {
      await db.weatherOptions.bulkPut(seedWeatherOptions);
    }

    const siteCount = await db.sites.count();
    if (siteCount === 0) {
      await db.sites.bulkPut(seedSites);
    }

    // Mark as seeded
    await config.put({ key: 'seed_version', value: SEED_VERSION });

    console.log('[SiteFlow] Seed data hydration complete');
  } catch (e) {
    console.error('[SiteFlow] Seed hydration failed:', e);
  }
}
