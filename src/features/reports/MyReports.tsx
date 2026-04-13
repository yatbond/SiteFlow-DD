import { useState, useEffect } from 'react';
import { useAuth } from '../../auth/context';
import { useI18n } from '../../shared/i18n';
import { db } from '../../db/dexie';
import { Badge, Card, EmptyState, Spinner } from '../../shared/components/UI';
import type { Report } from '../../types';

export function MyReports() {
  const { t } = useI18n();
  const { appUser } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const all = await db.reports.toArray();
        const my = all.filter(r => r.foremanId === appUser?.uid).sort((a, b) => b.date.localeCompare(a.date));
        setReports(my);
      } catch (e) {
        console.warn('Failed to load reports', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadReports();
  }, [appUser?.uid]);

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (reports.length === 0) return <EmptyState message={t('common.noData')} />;

  const sc: Record<string, { v: 'green' | 'yellow' | 'red' | 'gray'; l: string }> = {
    submitted: { v: 'green', l: '✓' }, pendingResolution: { v: 'yellow', l: '⚠' },
    draft: { v: 'gray', l: '📝' }, adopted: { v: 'green', l: '✓' },
    excluded: { v: 'red', l: '✗' }, locked: { v: 'gray', l: '🔒' },
  };

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('nav.myReports')}</h1>
      <div className="space-y-3">
        {reports.map(r => (
          <Card key={r.id} padding="sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{r.date}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{r.workFront} · {r.shift}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">{r.quantityDone} {r.unit}</p>
              </div>
              <Badge variant={(sc[r.status] || sc.draft).v}>{(sc[r.status] || sc.draft).l}</Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
