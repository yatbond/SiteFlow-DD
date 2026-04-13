import { useState, useEffect } from 'react';
import { useI18n } from '../../../shared/i18n';
import { db } from '../../../db/dexie';
import { Card, Badge, EmptyState, Spinner } from '../../../shared/components/UI';
import type { Report, Trade } from '../../../types';

export function TargetAnalysis() {
  const { t, lang } = useI18n();
  const [reports, setReports] = useState<Report[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [r, tr] = await Promise.all([db.reports.toArray(), db.trades.toArray()]);
        setReports(r.filter(rep => rep.status !== 'draft' && rep.quantityDone > 0));
        setTrades(tr);
      } catch (e) { console.warn(e); } finally { setIsLoading(false); }
    };
    load();
  }, []);

  const tradeName = (id: string) => {
    const tr = trades.find(t => t.id === id);
    return tr ? (lang === 'zh' ? tr.nameZh : tr.nameEn) : id;
  };

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (reports.length === 0) return <EmptyState message={t('common.noData')} />;

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-bold text-gray-900 dark:text-white">🎯 Target Analysis</h1>
      <div className="space-y-3">
        {reports.map(r => {
          const mh = r.labour.reduce((s, l) => s + l.headcount * l.hours, 0);
          const rate = mh > 0 ? r.quantityDone / mh : 0;
          const pi = r.isDuplicate ? null : rate; // simplified — real PI uses targetRate
          const flag: 'green' | 'yellow' | 'red' = pi !== null && pi >= 0.9 ? 'green' : pi !== null && pi >= 0.8 ? 'yellow' : 'red';
          return (
            <Card key={r.id} padding="sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{r.date} — {tradeName(r.tradeId)}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{r.workFront}</p>
                  <p className="text-sm">{t('dash.perfIndex')}: {pi !== null ? pi.toFixed(2) : 'N/A'}</p>
                </div>
                <Badge variant={flag}>{flag === 'green' ? '🟢' : flag === 'yellow' ? '🟡' : '🔴'}</Badge>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
