import { useState, useEffect } from 'react';
import { useI18n } from '../../../shared/i18n';
import { db } from '../../../db/dexie';
import { Card, Input, Select, Button, EmptyState, Spinner } from '../../../shared/components/UI';
import type { Trade, Site, TargetRate } from '../../../types';
import { v4 as uuid } from 'uuid';

export function BaselineSettings() {
  const { t, lang } = useI18n();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [targets, setTargets] = useState<TargetRate[]>([]);
  const [selectedTrade, setSelectedTrade] = useState('');
  const [selectedSite, setSelectedSite] = useState('');
  const [rate, setRate] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [tr, si] = await Promise.all([db.trades.toArray(), db.sites.toArray()]);
        setTrades(tr.filter(x => x.active));
        setSites(si.filter(x => x.active));
        // Load targets from Dexie config table (simplified)
        const allConfig = await db.config.toArray();
        const targetEntries = allConfig.filter(c => c.key.startsWith('target_'));
        setTargets(targetEntries.map(c => c.value as TargetRate));
      } catch (e) { console.warn(e); } finally { setIsLoading(false); }
    };
    load();
  }, []);

  const handleSave = async () => {
    if (!selectedTrade || !selectedSite || !rate) return;
    const newTarget: TargetRate = {
      id: uuid(),
      siteId: selectedSite,
      tradeId: selectedTrade,
      ratePerManHr: parseFloat(rate),
      effectiveFrom: new Date().toISOString(),
      setBy: 'current-user',
      setAt: new Date().toISOString(),
    };
    await db.config.put({ key: `target_${selectedSite}_${selectedTrade}`, value: newTarget });
    setTargets(prev => [...prev, newTarget]);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const tradeOpts = trades.map(tr => ({ value: tr.id, label: lang === 'zh' ? tr.nameZh : tr.nameEn }));
  const siteOpts = sites.map(s => ({ value: s.id, label: lang === 'zh' ? s.nameZh : s.nameEn }));

  const tradeName = (id: string) => { const tr = trades.find(t => t.id === id); return tr ? (lang === 'zh' ? tr.nameZh : tr.nameEn) : id; };
  const siteName = (id: string) => { const s = sites.find(x => x.id === id); return s ? (lang === 'zh' ? s.nameZh : s.nameEn) : id; };

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-bold text-gray-900 dark:text-white">⚙️ Target / Baseline Settings</h1>

      <Card padding="md">
        <div className="space-y-4">
          <Select label={t('report.site')} options={siteOpts} value={selectedSite} onChange={e => setSelectedSite(e.target.value)} placeholder="Select Site" />
          <Select label={t('report.trade')} options={tradeOpts} value={selectedTrade} onChange={e => setSelectedTrade(e.target.value)} placeholder="Select Trade" />
          <Input label={`${t('dash.targetRate')} (per man-hr)`} type="number" step="0.01" value={rate} onChange={e => setRate(e.target.value)} placeholder="e.g. 0.85" />
          <Button fullWidth onClick={handleSave} disabled={!selectedTrade || !selectedSite || !rate}>
            {saved ? '✓ Saved' : t('common.save')}
          </Button>
        </div>
      </Card>

      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-4">Current Targets</h2>
      {targets.length === 0 ? <EmptyState message={t('dash.noTarget')} /> : (
        <div className="space-y-2">
          {targets.map(tgt => (
            <Card key={tgt.id} padding="sm">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900 dark:text-white">{siteName(tgt.siteId)} — {tradeName(tgt.tradeId)}</span>
                <span className="text-amber-600 dark:text-amber-400 font-bold">{tgt.ratePerManHr} /man-hr</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
