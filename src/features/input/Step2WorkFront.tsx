import { useState, useEffect, useCallback, useRef } from 'react';
import { useI18n } from '../../shared/i18n';
import { db as localDb } from '../../db/dexie';
import { useBilingualSearch, useAutoSuggest } from '../../shared/hooks';
import { Card, Input, Button, Badge } from '../../shared/components/UI';
import { StepContainer } from './StepIndicator';
import type { ReportDraft } from '../../types';

interface Props {
  draft: Partial<ReportDraft>;
  onUpdate: (updates: Partial<ReportDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step2WorkFront({ draft, onUpdate, onBack, onNext }: Props) {
  const { t, lang } = useI18n();
  const [workFrontSuggestions, setWorkFrontSuggestions] = useState<string[]>([]);
  const [locationSuggestions, setLocationSuggestions] = useState<string[]>([]);

  // Load auto-suggest history from IndexedDB past reports
  useEffect(() => {
    async function loadHistory() {
      try {
        const reports = await localDb.reports.toArray();
        const wfSet = new Set<string>();
        const locSet = new Set<string>();
        for (const r of reports) {
          if (r.workFront) wfSet.add(r.workFront);
          if (r.location) locSet.add(r.location);
        }
        setWorkFrontSuggestions([...wfSet].sort());
        setLocationSuggestions([...locSet].sort());
      } catch (e) {
        console.warn('Failed to load work front history', e);
      }
    }
    loadHistory();
  }, []);

  const canProceed = !!(draft.workFront && draft.location);

  return (
    <StepContainer
      title={t('input.step2Title')}
      subtitle={t('input.step2Sub')}
      onBack={onBack}
      onNext={onNext}
      nextDisabled={!canProceed}
    >
      <div className="space-y-6">
        {/* Work Front (Building/Zone) */}
        <div>
          <Input
            label={t('input.workFront')}
            placeholder={t('input.workFrontPh')}
            value={draft.workFront || ''}
            onChange={e => onUpdate({ workFront: e.target.value })}
          />
          {/* Suggestions */}
          {workFrontSuggestions.length > 0 && !(draft.workFront) && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {workFrontSuggestions.slice(0, 6).map(wf => (
                <button
                  key={wf}
                  onClick={() => onUpdate({ workFront: wf })}
                  className="px-2.5 py-1 text-xs rounded-full border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-amber-400 hover:text-amber-600 transition-colors"
                >
                  {wf}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Location / Level */}
        <div>
          <Input
            label={t('input.location')}
            placeholder={t('input.locationPh')}
            value={draft.location || ''}
            onChange={e => onUpdate({ location: e.target.value })}
          />
          {locationSuggestions.length > 0 && !draft.location && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {locationSuggestions.slice(0, 6).map(loc => (
                <button
                  key={loc}
                  onClick={() => onUpdate({ location: loc })}
                  className="px-2.5 py-1 text-xs rounded-full border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-amber-400 hover:text-amber-600 transition-colors"
                >
                  {loc}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Work Source */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {t('input.workSource')}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['direct', 'subcontractor'] as const).map(source => (
              <button
                key={source}
                onClick={() => onUpdate({ workSource: source })}
                className={`
                  p-3 rounded-lg border-2 text-center transition-all
                  ${draft.workSource === source
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'
                  }
                `}
              >
                <span className="text-xl block mb-1">
                  {source === 'direct' ? '👷' : '👷‍♂️'}
                </span>
                <span className="text-sm font-medium">
                  {source === 'direct'
                    ? (lang === 'zh' ? '直屬工人' : 'Direct Labour')
                    : (lang === 'zh' ? '分包商' : 'Subcontractor')
                  }
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Shift */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {t('input.shift')}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['day', 'night', 'overtime'] as const).map(shift => (
              <button
                key={shift}
                onClick={() => onUpdate({ shift })}
                className={`
                  p-3 rounded-lg border-2 text-center transition-all
                  ${draft.shift === shift
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'
                  }
                `}
              >
                <span className="text-xl block mb-1">
                  {shift === 'day' ? '☀️' : shift === 'night' ? '🌙' : '🕑'}
                </span>
                <span className="text-xs font-medium">
                  {shift === 'day'
                    ? (lang === 'zh' ? '日更' : 'Day')
                    : shift === 'night'
                    ? (lang === 'zh' ? '夜更' : 'Night')
                    : (lang === 'zh' ? '加班' : 'OT')
                  }
                </span>
              </button>
            ))}
          </div>

          {/* Shift Hours Info */}
          <p className="text-xs text-gray-400 mt-1">
            {draft.shift === 'day' && (lang === 'zh' ? '08:00–17:30 (1小時午膳)' : '08:00–17:30 (1hr lunch)')}
            {draft.shift === 'night' && (lang === 'zh' ? '18:00–02:00' : '18:00–02:00')}
            {draft.shift === 'overtime' && (lang === 'zh' ? '17:30–20:30' : '17:30–20:30')}
          </p>
        </div>
      </div>
    </StepContainer>
  );
}