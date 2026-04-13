import { useState, useCallback, useRef } from 'react';
import { useI18n } from '../../shared/i18n';
import { useSites } from '../../data';
import { useTrades } from '../../data';
import { useBilingualSearch } from '../../shared/hooks';
import { Select, Card, Input } from '../../shared/components/UI';
import { StepContainer } from './StepIndicator';
import type { ReportDraft } from '../../types';

interface Props {
  draft: Partial<ReportDraft>;
  onUpdate: (updates: Partial<ReportDraft>) => void;
  onNext: () => void;
}

export function Step1SiteTrade({ draft, onUpdate, onNext }: Props) {
  const { t, lang } = useI18n();
  const { trades, isLoading: tradesLoading } = useTrades();
  const { sites, isLoading: sitesLoading } = useSites();

  const { filtered: filteredTrades, searchTerm, setSearchTerm } = useBilingualSearch(
    trades,
    ['nameEn', 'code'],
    ['nameZh']
  );

  // Filter trades by selected site's trades
  const selectedSite = sites.find(s => s.id === draft.siteId);
  const availableTrades = selectedSite?.tradeIds
    ? filteredTrades.filter(tr => selectedSite.tradeIds!.includes(tr.id))
    : filteredTrades;

  const canProceed = !!(draft.siteId && draft.tradeId);

  return (
    <StepContainer
      title={t('input.step1Title')}
      subtitle={t('input.step1Sub')}
      onNext={onNext}
      nextDisabled={!canProceed}
      showBack={false}
    >
      <div className="space-y-6">
        {/* Date — auto-filled */}
        <Input
          label={t('input.date')}
          type="date"
          value={draft.date || new Date().toISOString().split('T')[0]}
          onChange={e => onUpdate({ date: e.target.value })}
        />

        {/* Site Selector */}
        <div>
          <Select
            label={t('input.site')}
            options={sites.map(s => ({
              value: s.id,
              label: s.nameEn,
              labelZh: s.nameZh,
            }))}
            placeholder={sitesLoading ? t('common.loading') : t('input.selectSite')}
            value={draft.siteId || ''}
            onChange={e => onUpdate({ siteId: e.target.value, tradeId: undefined })}
          />
          {selectedSite && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {lang === 'zh' ? selectedSite.addressZh : selectedSite.addressEn}
            </p>
          )}
        </div>

        {/* Trade Selector with Search */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('input.trade')}
            </label>
          </div>
          <Input
            placeholder={t('input.searchTrade')}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <div className="mt-2 space-y-1 max-h-64 overflow-y-auto">
            {availableTrades.map(trade => (
              <button
                key={trade.id}
                onClick={() => onUpdate({ tradeId: trade.id })}
                className={`
                  w-full text-left px-3 py-2.5 rounded-lg border transition-all
                  ${draft.tradeId === trade.id
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900 dark:text-white">
                    {lang === 'zh' ? trade.nameZh : trade.nameEn}
                  </span>
                  <span className="text-xs text-gray-400 font-mono">{trade.code}</span>
                </div>
                {trade.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                    {trade.description}
                  </p>
                )}
              </button>
            ))}
            {availableTrades.length === 0 && !tradesLoading && (
              <p className="text-sm text-gray-400 text-center py-4">{t('common.noData')}</p>
            )}
          </div>
        </div>
      </div>
    </StepContainer>
  );
}