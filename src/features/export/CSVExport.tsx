import { useState, useMemo } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { db as localDb } from '../../db/dexie';
import { useI18n } from '../../shared/i18n';
import { Card, Input, Button, Badge, Select } from '../../shared/components/UI';
import type { Report } from '../../types';

interface ExportFilters {
  dateFrom: string;
  dateTo: string;
  siteId: string;
  tradeId: string;
}

export function CSVExport() {
  const { t, lang } = useI18n();
  const [filters, setFilters] = useState<ExportFilters>({
    dateFrom: new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0],
    dateTo: new Date().toISOString().split('T')[0],
    siteId: '',
    tradeId: '',
  });
  const [isExporting, setIsExporting] = useState(false);
  const [previewData, setPreviewData] = useState<Report[]>([]);
  const [isPreview, setIsPreview] = useState(false);

  const updateFilter = (key: keyof ExportFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Preview data
  const handlePreview = async () => {
    setIsPreview(true);
    try {
      let q = query(
        collection(db, 'reports'),
        where('date', '>=', filters.dateFrom),
        where('date', '<=', filters.dateTo),
      );
      const snap = await getDocs(q);
      let items = snap.docs.map(d => ({ id: d.id, ...d.data() } as Report));

      if (filters.siteId) items = items.filter(r => r.siteId === filters.siteId);
      if (filters.tradeId) items = items.filter(r => r.tradeId === filters.tradeId);

      setPreviewData(items);
    } catch (e) {
      // Fallback to IndexedDB
      const local = await localDb.reports.toArray();
      const filtered = local.filter((r: any) =>
        r.date >= filters.dateFrom && r.date <= filters.dateTo &&
        (!filters.siteId || r.siteId === filters.siteId) &&
        (!filters.tradeId || r.tradeId === filters.tradeId)
      );
      setPreviewData(filtered as any);
    }
  };

  // Generate CSV
  const generateCSV = (): string => {
    const headers = [
      'Date', 'Site', 'Trade', 'Work Front', 'Location', 'Shift', 'Work Source',
      'Quantity Done', 'Unit', 'Total Man-Hours', 'Total Plant-Hours',
      'Constraints', 'Weather', 'Status', 'Submitted At', 'Remarks',
    ];

    const rows = previewData.map(r => {
      const totalManHrs = r.labour.reduce((s, l) => s + (l.headcount || 0) * (l.hours || 0), 0);
      const totalPlantHrs = r.plants?.reduce((s, p) => s + (p.hours || 0), 0) || 0;

      return [
        r.date, r.siteId, r.tradeId, r.workFront, r.location,
        r.shift, r.workSource,
        r.quantityDone, r.unit, totalManHrs, totalPlantHrs,
        r.constraints?.join('; ') || '',
        r.weather?.join('; ') || '',
        r.status, r.submittedAt || '',
        `"${(r.remarks || '').replace(/"/g, '""')}"`,
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (previewData.length === 0) await handlePreview();
      const csv = generateCSV();
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }); // BOM for Excel
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `siteflow_export_${filters.dateFrom}_${filters.dateTo}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Export failed', e);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
        📤 {t('export.title')}
      </h2>

      {/* Date Range */}
      <Card>
        <h3 className="text-base font-semibold mb-3 text-gray-900 dark:text-white">
          {t('export.dateRange')}
        </h3>
        <div className="flex gap-3">
          <Input
            type="date"
            label={t('export.from')}
            value={filters.dateFrom}
            onChange={e => updateFilter('dateFrom', e.target.value)}
          />
          <Input
            type="date"
            label={t('export.to')}
            value={filters.dateTo}
            onChange={e => updateFilter('dateTo', e.target.value)}
          />
        </div>
      </Card>

      {/* Site & Trade filters */}
      <Card>
        <div className="flex gap-3">
          <div className="flex-1">
            <Input
              placeholder={t('dashboard.filterSite')}
              value={filters.siteId}
              onChange={e => updateFilter('siteId', e.target.value)}
            />
          </div>
          <div className="flex-1">
            <Input
              placeholder={t('input.trade')}
              value={filters.tradeId}
              onChange={e => updateFilter('tradeId', e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          variant="secondary"
          onClick={handlePreview}
          fullWidth
        >
          {isPreview ? t('export.refresh') : t('export.preview')}
        </Button>
        <Button
          variant="primary"
          onClick={handleExport}
          disabled={isExporting || previewData.length === 0}
          fullWidth
        >
          {isExporting
            ? (lang === 'zh' ? '匯出中...' : 'Exporting...')
            : `📥 CSV (${previewData.length} ${lang === 'zh' ? '行' : 'rows'})`
          }
        </Button>
      </div>

      {/* Preview */}
      {isPreview && previewData.length > 0 && (
        <Card>
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">
            {t('export.preview')} ({previewData.length} rows)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-2 py-1 text-left">Date</th>
                  <th className="px-2 py-1 text-left">Trade</th>
                  <th className="px-2 py-1 text-left">Work Front</th>
                  <th className="px-2 py-1 text-right">Qty</th>
                  <th className="px-2 py-1 text-right">Man-Hrs</th>
                  <th className="px-2 py-1 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {previewData.slice(0, 20).map((r, idx) => {
                  const mh = r.labour.reduce((s, l) => s + (l.headcount || 0) * (l.hours || 0), 0);
                  return (
                    <tr key={idx} className="border-b border-gray-100 dark:border-gray-800">
                      <td className="px-2 py-1">{r.date}</td>
                      <td className="px-2 py-1">{r.tradeId}</td>
                      <td className="px-2 py-1">{r.workFront}</td>
                      <td className="px-2 py-1 text-right">{r.quantityDone}</td>
                      <td className="px-2 py-1 text-right">{mh}</td>
                      <td className="px-2 py-1">
                        <Badge variant={r.status === 'submitted' ? 'green' : 'gray'}>
                          {r.status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
                {previewData.length > 20 && (
                  <tr>
                    <td colSpan={6} className="px-2 py-2 text-center text-gray-400">
                      ... and {previewData.length - 20} more rows
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}