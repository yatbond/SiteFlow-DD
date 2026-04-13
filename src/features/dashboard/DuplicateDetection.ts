import { useState, useEffect, useCallback } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { db as localDb } from '../../db/dexie';
import { useI18n } from '../../shared/i18n';
import { Card, Badge, Button } from '../../shared/components/UI';
import type { Report, ReportDraft } from '../../types';

// ---- Anti-Copy Check ----
// Compares draft against foreman's own last report for same trade+workfront
export function useAntiCopyCheck(draft: Partial<ReportDraft> | null) {
  const [copyWarning, setCopyWarning] = useState<{
    isSimilar: boolean;
    similarity: number;
    previousReport: Report | null;
  }>({ isSimilar: false, similarity: 0, previousReport: null });

  useEffect(() => {
    if (!draft?.tradeId || !draft?.workFront || !draft?.foremanId) {
      setCopyWarning({ isSimilar: false, similarity: 0, previousReport: null });
      return;
    }

    async function check() {
      try {
        // Check local DB first (faster)
        const localReports = await localDb.reports
          .where('foremanId').equals(draft.foremanId!)
          .toArray();

        const sameTradeWorkfront = localReports.filter(r =>
          r.tradeId === draft.tradeId &&
          r.workFront === draft.workFront &&
          r.date !== draft.date // Exclude today's draft
        ).sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));

        if (sameTradeWorkfront.length === 0) {
          setCopyWarning({ isSimilar: false, similarity: 0, previousReport: null });
          return;
        }

        const prev = sameTradeWorkfront[0];
        const sim = calculateSimilarity(draft, prev);

        setCopyWarning({
          isSimilar: sim > 0.85,
          similarity: sim,
          previousReport: prev,
        });
      } catch (e) {
        console.warn('Anti-copy check failed', e);
      }
    }
    check();
  }, [draft?.tradeId, draft?.workFront, draft?.foremanId, draft?.quantityDone]);

  return copyWarning;
}

function calculateSimilarity(draft: Partial<ReportDraft>, prev: Report): number {
  let matches = 0;
  let total = 0;

  // Quantity comparison
  total++;
  if (draft.quantityDone && prev.quantityDone) {
    const ratio = Math.min(draft.quantityDone, prev.quantityDone) / Math.max(draft.quantityDone, prev.quantityDone);
    if (ratio > 0.9) matches++;
  }

  // Labour comparison
  if (draft.labour && prev.labour) {
    total++;
    const draftTotal = draft.labour.reduce((s, l) => s + (l.headcount || 0), 0);
    const prevTotal = prev.labour.reduce((s, l) => s + (l.headcount || 0), 0);
    const ratio = draftTotal > 0 && prevTotal > 0
      ? Math.min(draftTotal, prevTotal) / Math.max(draftTotal, prevTotal)
      : 0;
    if (ratio > 0.9) matches++;
  }

  // Constraints comparison
  total++;
  if (draft.constraints && prev.constraints) {
    const overlap = draft.constraints.filter(c => prev.constraints.includes(c)).length;
    const union = new Set([...draft.constraints, ...prev.constraints]).size;
    if (union > 0 && overlap / union > 0.8) matches++;
  }

  // Weather comparison
  total++;
  if (draft.weather && prev.weather) {
    const overlap = draft.weather.filter(w => prev.weather.includes(w)).length;
    const union = new Set([...draft.weather, ...prev.weather]).size;
    if (union > 0 && overlap / union > 0.8) matches++;
  }

  return total > 0 ? matches / total : 0;
}

// ---- Duplicate Detection (Manager View) ----
// Finds reports from different foremen on same trade+workfront+date

export interface DuplicateGroup {
  id: string;
  tradeId: string;
  workFront: string;
  date: string;
  reports: Report[];
  status: 'unresolved' | 'adopted' | 'separate' | 'reviewed';
}

export function useDuplicateDetection(date?: string) {
  const [groups, setGroups] = useState<DuplicateGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadDuplicates = useCallback(async (filterDate?: string) => {
    setIsLoading(true);
    try {
      const q = filterDate
        ? query(collection(db, 'reports'), where('date', '==', filterDate))
        : query(collection(db, 'reports'));

      const snap = await getDocs(q);
      const reports = snap.docs.map(d => ({ id: d.id, ...d.data() } as Report));

      // Group by tradeId + workFront + date
      const map = new Map<string, Report[]>();
      for (const r of reports) {
        if (r.workSource !== 'subcontractor') continue; // Only check subcon overlap
        const key = `${r.tradeId}|${r.workFront}|${r.date}`;
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(r);
      }

      // Filter to groups with multiple reports from different foremen
      const duplicates: DuplicateGroup[] = [];
      for (const [key, reps] of map) {
        const uniqueForemen = new Set(reps.map(r => r.foremanId));
        if (uniqueForemen.size > 1) {
          const [tradeId, workFront, d] = key.split('|');
          duplicates.push({
            id: key,
            tradeId,
            workFront,
            date: d,
            reports: reps,
            status: reps[0]?.isDuplicate ? 'adopted' : 'unresolved',
          });
        }
      }

      setGroups(duplicates);
    } catch (e) {
      console.error('Duplicate detection failed', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadDuplicates(date); }, [date, loadDuplicates]);

  return { groups, isLoading, refresh: () => loadDuplicates(date) };
}