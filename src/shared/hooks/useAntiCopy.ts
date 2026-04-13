import { useRef, useCallback } from 'react';
import { db } from '../../db/dexie';
import type { ReportDraft } from '../../types';

/**
 * Anti-copy protection per PRD §4.4:
 * If a new submission is ≥90% identical to the previous day's submission
 * (same foreman + trade + work front), show confirmation prompt.
 */

interface AntiCopyResult {
  isCopyWarning: boolean;
  similarity: number;
  checkCopy: (draft: Partial<ReportDraft>, foremanId: string) => Promise<boolean>;
}

function calculateSimilarity(a: Partial<ReportDraft>, b: Partial<ReportDraft>): number {
  let matches = 0;
  let total = 0;

  // Compare scalar fields
  const fields: (keyof ReportDraft)[] = ['siteId', 'tradeId', 'workFront', 'shift', 'workSource', 'quantityDone', 'unit'];
  for (const f of fields) {
    if (a[f] !== undefined || b[f] !== undefined) {
      total++;
      if (a[f] === b[f]) matches++;
    }
  }

  // Compare labour (by roleId + headcount match)
  if (a.labour && a.labour.length > 0 && b.labour && b.labour.length > 0) {
    total++;
    const aRoles = new Set(a.labour.map(l => l.roleId + ':' + l.headcount));
    const bRoles = new Set(b.labour.map(l => l.roleId + ':' + l.headcount));
    const overlap = [...aRoles].filter(x => bRoles.has(x)).length;
    const union = new Set([...aRoles, ...bRoles]).size;
    matches += union > 0 ? overlap / union : 0;
  }

  return total > 0 ? matches / total : 0;
}

export function useAntiCopy(): AntiCopyResult {
  const warningRef = useRef(false);
  const similarityRef = useRef(0);

  const checkCopy = useCallback(async (draft: Partial<ReportDraft>, foremanId: string): Promise<boolean> => {
    try {
      // Find previous submission by same foreman + same trade + same work front
      const allReports = await db.reports
        .where('foremanId')
        .equals(foremanId)
        .toArray();

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 7); // Check last 7 days
      const yStr = yesterday.toISOString().split('T')[0];

      const prev = allReports
        .filter(r => r.tradeId === draft.tradeId && r.workFront === draft.workFront && r.date >= yStr)
        .sort((a, b) => b.date.localeCompare(a.date))[0];

      if (!prev) {
        warningRef.current = false;
        similarityRef.current = 0;
        return false;
      }

      const sim = calculateSimilarity(draft, prev as unknown as Partial<ReportDraft>);
      similarityRef.current = sim;
      warningRef.current = sim >= 0.9;
      return sim >= 0.9;
    } catch (e) {
      console.warn('[AntiCopy] check failed:', e);
      return false;
    }
  }, []);

  return {
    isCopyWarning: warningRef.current,
    similarity: similarityRef.current,
    checkCopy,
  };
}
