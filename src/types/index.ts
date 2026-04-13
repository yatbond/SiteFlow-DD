// ============================================================
// SiteFlow Type Definitions
// Based on PRD v4 §4 Data Model
// ============================================================

// ---- Status Enums ----

export type ReportStatus =
  | 'draft'
  | 'submitted'
  | 'pendingResolution'
  | 'adopted'
  | 'excluded'
  | 'locked';

export type WorkSource = 'direct' | 'subcontractor';

export type ShiftType = 'day' | 'night' | 'overtime';

export type NoWorkReason = 'weather' | 'safety' | 'noResource' | 'other';

export type SafetyIncidentType =
  | 'nearMiss'
  | 'minorInjury'
  | 'majorInjury'
  | 'dangerousOccurrence'
  | 'propertyDamage';

export type UserRole = 'foreman' | 'subcontractor' | 'estimator' | 'manager' | 'superuser';

export type SyncStatus = 'synced' | 'syncing' | 'pending';

// ---- Reference Data Types ----

export interface Trade {
  id: string;
  code: string;
  nameEn: string;
  nameZh: string;
  standardUnit: string;
  category?: string;
  description?: string;
  primaryLaborTypes?: string[];
  active: boolean;
  sortOrder: number;
  dualUnit?: string; // e.g. Asphalt has m² and tonnes
}

export interface LaborRole {
  id: string;
  nameEn: string;
  nameZh: string;
  category: string;
  active: boolean;
}

export interface PlantCatalog {
  id: string;
  type: string;
  nameEn: string;
  nameZh: string;
  category: string;
  categoryEn: string;
  categoryZh: string;
  brand: string;
  model: string;
  active: boolean;
}

export interface Constraint {
  id: string;
  category: string;
  categoryZh: string;
  nameEn: string;
  nameZh: string;
  icon?: string;
  active: boolean;
}

export interface WeatherOption {
  id: string;
  nameEn: string;
  nameZh: string;
  icon: string;
  active: boolean;
  sortOrder: number;
  isSignal?: boolean;
  severity?: 'amber' | 'red' | 'black';
}

// ---- Core Data Types ----

export interface LabourEntry {
  roleId: string;
  headcount: number;
  hours: number;
  isPresent: boolean;
}

export interface PlantEntry {
  catalogId: string;
  hours: number;
  isOperational: boolean;
}

export interface PhotoEntry {
  url: string;
  thumbnailUrl?: string;
  capturedAt: string;
  sizeKB?: number;
  aiDescription?: string;
}

export interface SafetyIncident {
  hasIncident: boolean;
  incidentType?: SafetyIncidentType;
  description?: string;
  photo?: PhotoEntry;
}

export interface WeatherEntry {
  condition: string;
  temperature?: number;
  humidity?: number;
}

// ---- Report Draft (form state) ----

export interface ReportDraft {
  // Meta
  id?: string;
  foremanId?: string;
  siteId?: string;
  tradeId?: string;
  date?: string;
  shift?: ShiftType;
  workSource?: WorkSource;
  // Location
  workFront?: string;
  location?: string;
  // Resources
  labour?: LabourEntry[];
  plants?: PlantEntry[];
  // Progress
  quantityDone?: number;
  unit?: string;
  // Constraints & Weather
  constraints?: string[];
  weather?: string[];
  // Media
  photoUrls?: string[];
  remarks?: string;
}

// ---- Report (submitted, stored in Firestore) ----

export interface Report {
  id?: string;
  foremanId: string;
  siteId: string;
  siteName?: string;
  tradeId: string;
  date: string;
  shift: ShiftType;
  workSource: WorkSource;
  workFront: string;
  location: string;
  // Resources
  labour: LabourEntry[];
  plants: PlantEntry[];
  // Progress
  quantityDone: number;
  unit: string;
  // Constraints
  constraints: string[];
  weather: string[];
  // Media
  photoUrls: string[];
  remarks: string;
  // Status
  status: ReportStatus;
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
  // Duplicate detection
  isDuplicate: boolean;
  duplicateGroup?: string | null;
  // Audit
  auditTrail: AuditEntry[];
}

export interface AuditEntry {
  action: string;
  by: string;
  at: string;
  details?: string;
}

// ---- User Type ----

export interface User {
  uid?: string;
  email?: string;
  phone?: string;
  role: UserRole;
  nameEn: string;
  nameZh?: string;
  sites?: string[];
  isActive: boolean;
  // PIN auth (foremen/subcon)
  pinHash?: string;
  deviceId?: string;
  failedAttempts?: number;
  lockedUntil?: string;
  // Corporate auth (manager/estimator/superuser)
  domain?: string;
  // Subcontractor
  companyName?: string;
}

// ---- Site Type ----

export interface Site {
  id: string;
  nameEn: string;
  nameZh: string;
  addressEn?: string;
  addressZh?: string;
  projectCode: string;
  active: boolean;
  tradeIds?: string[];
  standardProductiveHours: number;
}

// ---- Target Rate ----

export interface TargetRate {
  id: string;
  siteId: string;
  workFront?: string;
  tradeId: string;
  ratePerManHr: number;
  effectiveFrom: string;
  setBy: string;
  setAt: string;
}

// ---- Duplicate Group ----

export interface DuplicateGroup {
  id: string;
  siteId: string;
  workFront: string;
  tradeId: string;
  date: string;
  reportIds: string[];
  status: 'unresolved' | 'adopted' | 'separate' | 'reviewed';
  resolvedBy?: string;
  resolvedAt?: string;
  adoptedReportId?: string;
}

// ---- Productivity Calculation ----

export interface ProductivityResult {
  totalManHours: number;
  productivityRate: number;
  targetRate: number | null;
  performanceIndex: number | null;
  flagColor: 'red' | 'yellow' | 'green' | 'suspicious' | 'none';
  isNoWork: boolean;
}

// ---- Sync Queue (IndexedDB) ----

export interface SyncQueueItem {
  id: string;
  collection: string;
  operation: 'add' | 'update' | 'delete';
  data: any;
  docId?: string;
  createdAt: string;
  retries: number;
  lastError?: string;
}