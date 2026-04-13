import { useI18n } from '../../shared/i18n';
import { Card, Badge, Button } from '../../shared/components/UI';
import type { ReportDraft } from '../../types';

interface Props {
  draft: Partial<ReportDraft>;
  onBack: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export function FinalReview({ draft, onBack, onSubmit, isSubmitting }: Props) {
  const { t, lang } = useI18n();

  const items = [
    { label: t('input.date'), value: draft.date || '—' },
    { label: t('input.site'), value: draft.siteId || '—' },
    { label: t('input.trade'), value: draft.tradeId || '—' },
    { label: t('input.workFront'), value: draft.workFront || '—' },
    { label: t('input.location'), value: draft.location || '—' },
    { label: t('input.workSource'), value: draft.workSource
      ? (draft.workSource === 'direct'
        ? (lang === 'zh' ? '直屬工人' : 'Direct Labour')
        : (lang === 'zh' ? '分包商' : 'Subcontractor'))
      : '—' },
    { label: t('input.shift'), value: draft.shift
      ? (draft.shift === 'day' ? (lang === 'zh' ? '日更' : 'Day') : draft.shift === 'night' ? (lang === 'zh' ? '夜更' : 'Night') : (lang === 'zh' ? '加班' : 'OT'))
      : '—' },
    { label: t('input.quantityDone'), value: draft.quantityDone ? `${draft.quantityDone} ${draft.unit || ''}` : '—' },
    { label: t('input.labour'), value: draft.labour
      ? `${draft.labour.length} ${lang === 'zh' ? '組' : 'entries'} — ${draft.labour.reduce((s, l) => s + (l.headcount || 0), 0)} ${lang === 'zh' ? '人' : 'pax'}`
      : '—' },
    { label: t('input.plant'), value: draft.plants?.length ? `${draft.plants.length} ${lang === 'zh' ? '台' : 'units'}` : (lang === 'zh' ? '無' : 'None') },
    { label: t('input.constraints'), value: draft.constraints?.length ? `${draft.constraints.length} ${lang === 'zh' ? '項' : 'items'}` : (lang === 'zh' ? '無' : 'None') },
    { label: t('input.weather'), value: draft.weather?.length ? `${draft.weather.length} ${lang === 'zh' ? '項' : 'items'}` : (lang === 'zh' ? '無' : 'None') },
    { label: t('input.photos'), value: draft.photoUrls?.length ? `${draft.photoUrls.length}/4` : '0/4' },
  ];

  return (
    <div className="space-y-4 pb-4">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
        {t('input.reviewTitle')}
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {t('input.reviewSub')}
      </p>

      <Card padding="none">
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-gray-500 dark:text-gray-400">{item.label}</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white text-right">{item.value}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Remarks preview */}
      {draft.remarks && (
        <Card>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t('input.remarks')}</p>
          <p className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap">{draft.remarks}</p>
        </Card>
      )}

      {/* Duplicate Warning */}
      {draft.workSource === 'subcontractor' && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800">
          <span className="text-lg">⚠️</span>
          <div>
            <p className="text-sm font-medium text-orange-700 dark:text-orange-400">
              {lang === 'zh' ? '分包商報告 — 可能觸發重複檢測' : 'Subcon Report — May Trigger Duplicate Check'}
            </p>
            <p className="text-xs text-orange-600 dark:text-orange-500 mt-0.5">
              {lang === 'zh' ? '系統會自動比對其他前線人員的同工種報告' : 'System will auto-compare with other foremen on the same trade/workfront'}
            </p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 mt-4">
        <button
          onClick={onBack}
          disabled={isSubmitting}
          className="flex-1 h-12 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium transition-colors hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
        >
          {t('common.back')}
        </button>
        <button
          onClick={onSubmit}
          disabled={isSubmitting}
          className="flex-1 h-12 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting
            ? (lang === 'zh' ? '提交中...' : 'Submitting...')
            : (lang === 'zh' ? '✓ 確認提交' : '✓ Confirm Submit')
          }
        </button>
      </div>
    </div>
  );
}