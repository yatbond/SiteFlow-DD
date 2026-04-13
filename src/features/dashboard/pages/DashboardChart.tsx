import { useState, useEffect, useMemo } from 'react';
import { useI18n } from '../../../shared/i18n';
import { db } from '../../../db/dexie';
import { Card, Select, Spinner, EmptyState } from '../../../shared/components/UI';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { Report, Trade } from '../../../types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export function DashboardChart() {
  const { t, lang } = useI18n();
  const [reports, setReports] = useState<Report[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [selectedTrade, setSelectedTrade] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [r, tr] = await Promise.all([db.reports.toArray(), db.trades.toArray()]);
        setReports(r.filter(rep => rep.status !== 'draft'));
        setTrades(tr);
      } catch (e) { console.warn(e); } finally { setIsLoading(false); }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    let data = reports;
    if (selectedTrade) data = data.filter(r => r.tradeId === selectedTrade);
    return data.sort((a, b) => a.date.localeCompare(b.date));
  }, [reports, selectedTrade]);

  const chartData = useMemo(() => {
    const labels = filtered.map(r => r.date);
    const rates = filtered.map(r => {
      const mh = r.labour.reduce((s, l) => s + l.headcount * l.hours, 0);
      return mh > 0 ? r.quantityDone / mh : 0;
    });
    return {
      labels,
      datasets: [{
        label: t('dash.productivity'),
        data: rates,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245,158,11,0.1)',
        tension: 0.3,
        fill: true,
      }],
    };
  }, [filtered, t]);

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const tradeOptions = trades.map(tr => ({ value: tr.id, label: lang === 'zh' ? tr.nameZh : tr.nameEn }));

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-bold text-gray-900 dark:text-white">📊 {t('dash.productivity')}</h1>
      <Select options={tradeOptions} placeholder={t('report.trade')} value={selectedTrade} onChange={e => setSelectedTrade(e.target.value)} />
      {filtered.length === 0 ? <EmptyState message={t('common.noData')} /> : (
        <Card padding="sm"><Line data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} /></Card>
      )}
    </div>
  );
}
