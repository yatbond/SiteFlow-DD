import { useState, useEffect, useMemo } from 'react';
import { useI18n } from '../../shared/i18n';
import { db as localDb } from '../../db/dexie';
import { Card, Badge, Spinner, Input } from '../../shared/components/UI';
import type { Report, TargetRate } from '../../types';

// ---- Productivity Calculator ----
interface ProductivityRow {
  report: Report;
  totalManHours: number;
  plantHours: number;
  outputPerManHr: number;
  targetRate: number;
  performanceIndex: number;
  isSuspicious: boolean;
}

function calcProductivity(report: Report, targetRate: number): Omit<ProductivityRow, 'targetRate'> {
  const totalManHours = report.labour.reduce((sum, l) => sum + (l.headcount || 0) * (l.hours || 0), 0);
  const plantHours = report.plants.reduce((sum, p) => sum + (p.hours || 0), 0);
  const outputPerManHr = totalManHours > 0 ? report.quantityDone / totalManHours : 0;
  const performanceIndex = targetRate > 0 ? outputPerManHr / targetRate : 0;

  const isSuspicious = (
    (targetRate > 0 && outputPerManHr > targetRate * 3) ||
    (totalManHours === 0 && report.quantityDone > 0) ||
    report.quantityDone === 0
  );

  return { report, totalManHours, plantHours, outputPerManHr, performanceIndex, isSuspicious };
}

export function DashboardTable() {
  const { t, lang } = useI18n();
  const [reports, setReports] = useState<Report[]>([]);
  const [targetRates, setTargetRates] = useState<TargetRate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterSite, setFilterSite] = useState('');
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

  // Load reports from Dexie (offline-first) with optional Firestore overlay
  useEffect(() => {
    const loadReports = async () => {
      try {
        // Primary: load from Dexie
        let localReports = await localDb.reports.toArray();
        
        // Filter by date if set
        if (filterDate) {
          localReports = localReports.filter(r => r.date === filterDate);
        }
        setReports(localReports as Report[]);
      } catch (e) {
        console.warn('Failed to load reports from Dexie', e);
        setReports([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadReports();
  }, [filterDate]);

  // Load target rates from config table
  useEffect(() => {
    const loadTargets = async () => {
      try {
        const allConfig = await localDb.config.toArray();
        const targetEntries = allConfig.filter(c => c.key.startsWith('target_'));
        setTargetRates(targetEntries.map(c => c.value as TargetRate));
      } catch (e) {
        console.warn('Failed to load target rates', e);
      }
    };
    loadTargets();
  }, []);

  // Build productivity rows
  const rows = useMemo(() => {
    let filtered = reports;
    if (filterSite) filtered = filtered.filter(r => r.siteId === filterSite);

    return filtered.map(report => {
      const rate = targetRates.find(tr => tr.tradeId === report.tradeId && tr.siteId === report.siteId);
      const targetValue = rate?.ratePerManHr || 0;
      const prod = calcProductivity(report, targetValue);
      return { ...prod, targetRate: targetValue } as ProductivityRow;
    });
  }, [reports, targetRates, filterSite]);

  // Aggregates
  const avgPerformance = rows.length > 0
    ? rows.reduce((s, r) => s + r.performanceIndex, 0) / rows.filter(r => r.targetRate > 0).length || 0
    : 0;
  const suspiciousCount = rows.filter(r => r.isSuspicious).length;
  const totalManHours = rows.reduce((s, r) => s + r.totalManHours, 0);
  const totalOutput = rows.reduce((s, r) => s + r.report.quantityDone, 0);

  if (isLoading) return <Spinner size="lg" />;

  return (
    <div className="space-y-4 p-4">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
        {t('dashboard.title')}
      </h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('dashboard.avgPerformance')}</p>
          <p className={`text-2xl font-bold ${avgPerformance >= 1 ? 'text-green-600' : avgPerformance >= 0.7 ? 'text-yellow-600' : 'text-red-600'}`}>
            {(avgPerformance * 100).toFixed(0)}%
          </p>
        </Card>
        <Card>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('dashboard.totalOutput')}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalOutput.toLocaleString()}</p>
        </Card>
        <Card>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('dashboard.totalManHours')}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalManHours.toLocaleString()}</p>
        </Card>
        <Card>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('dashboard.suspicious')}</p>
          <p className={`text-2xl font-bold ${suspiciousCount > 0 ? 'text-orange-600' : 'text-green-600'}`}>
            {suspiciousCount}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <Input
          type="date"
          value={filterDate}
          onChange={e => setFilterDate(e.target.value)}
          className="w-40"
        />
        <div className="flex-1">
          <Input
            placeholder={t('dashboard.filterSite')}
            value={filterSite}
            onChange={e => setFilterSite(e.target.value)}
          />
        </div>
      </div>

      {/* Data Table */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                <th className="px-3 py-2 text-left font-medium text-gray-500">{t('input.trade')}</th>
                <th className="px-3 py-2 text-left font-medium text-gray-500">{t('input.workFront')}</th>
                <th className="px-3 py-2 text-right font-medium text-gray-500">Qty</th>
                <th className="px-3 py-2 text-right font-medium text-gray-500">Man-Hrs</th>
                <th className="px-3 py-2 text-right font-medium text-gray-500">Output/Hr</th>
                <th className="px-3 py-2 text-right font-medium text-gray-500">Target</th>
                <th className="px-3 py-2 text-right font-medium text-gray-500">PI</th>
                <th className="px-3 py-2 text-center font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx} className={`border-b border-gray-100 dark:border-gray-800 ${row.isSuspicious ? 'bg-orange-50 dark:bg-orange-900/10' : ''}`}>
                  <td className="px-3 py-2 font-medium text-gray-900 dark:text-white">{row.report.tradeId}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{row.report.workFront}</td>
                  <td className="px-3 py-2 text-right">{row.report.quantityDone.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right">{row.totalManHours}</td>
                  <td className="px-3 py-2 text-right font-mono">{row.outputPerManHr.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right font-mono text-gray-400">{row.targetRate > 0 ? row.targetRate.toFixed(2) : '—'}</td>
                  <td className={`px-3 py-2 text-right font-bold ${row.performanceIndex >= 1 ? 'text-green-600' : row.performanceIndex >= 0.7 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {(row.performanceIndex * 100).toFixed(0)}%
                  </td>
                  <td className="px-3 py-2 text-center">
                    {row.isSuspicious && <Badge variant="suspicious">{lang === 'zh' ? '可疑' : 'FLAG'}</Badge>}
                    {!row.isSuspicious && row.performanceIndex >= 1 && <Badge variant="green">✓</Badge>}
                    {!row.isSuspicious && row.performanceIndex < 1 && row.performanceIndex > 0 && <Badge variant="yellow">⚠</Badge>}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-3 py-8 text-center text-gray-400">
                    {t('common.noData')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}