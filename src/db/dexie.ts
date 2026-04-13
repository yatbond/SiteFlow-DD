import Dexie, { type Table } from 'dexie';
import type { Report, ReportDraft, Trade, PlantCatalog, LaborRole, Constraint, WeatherOption, Site, SyncQueueItem } from '../types';

export class SiteFlowDB extends Dexie {
  // Collections
  reports!: Table<Report, string>;
  drafts!: Table<{ id: string; data: Partial<ReportDraft>; updatedAt: string }, string>;
  trades!: Table<Trade, string>;
  plantCatalog!: Table<PlantCatalog, string>;
  laborRoles!: Table<LaborRole, string>;
  constraints!: Table<Constraint, string>;
  weatherOptions!: Table<WeatherOption, string>;
  sites!: Table<Site, string>;
  syncQueue!: Table<SyncQueueItem, string>;
  config!: Table<{ key: string; value: any }, string>;

  constructor() {
    super('SiteFlowDB_DD');

    this.version(1).stores({
      reports: 'id, date, siteId, tradeId, foremanId, workFront, status',
      drafts: 'id',
      trades: 'id, code, nameEn, nameZh, active, sortOrder',
      plantCatalog: 'id, type, category, categoryEn, brand, model, nameEn, active',
      laborRoles: 'id, nameEn, nameZh, category, active',
      constraints: 'id, category, nameEn, active',
      weatherOptions: 'id, nameEn, active, sortOrder',
      sites: 'id, nameEn, nameZh, active',
      syncQueue: 'id, collection, operation, createdAt',
      config: 'key',
    });
  }
}

export const db = new SiteFlowDB();

// ---- Sync Helpers ----

export async function getLastSyncTime(collection: string): Promise<string | null> {
  const entry = await db.config.get(`lastSync_${collection}`);
  return entry?.value || null;
}

export async function setLastSyncTime(collection: string, timestamp: string): Promise<void> {
  await db.config.put({ key: `lastSync_${collection}`, value: timestamp });
}

// ---- Draft Helpers ----

export async function saveDraft(draft: Partial<ReportDraft>): Promise<void> {
  await db.drafts.put({ id: 'current', data: draft, updatedAt: new Date().toISOString() });
}

export async function loadDraft(): Promise<Partial<ReportDraft> | null> {
  const entry = await db.drafts.get('current');
  return entry?.data || null;
}

export async function clearDraft(): Promise<void> {
  await db.drafts.delete('current');
}