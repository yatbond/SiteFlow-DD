import { useState, useRef } from 'react';
import { useI18n } from '../../shared/i18n';
import { useWeatherOptions } from '../../data';
import { Input, Card, Button, Badge, Select } from '../../shared/components/UI';
import { StepContainer } from './StepIndicator';
import type { ReportDraft } from '../../types';

interface Props {
  draft: Partial<ReportDraft>;
  onUpdate: (updates: Partial<ReportDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step4Progress({ draft, onUpdate, onBack, onNext }: Props) {
  const { t, lang } = useI18n();
  const { weatherOptions, isLoading: weatherLoading } = useWeatherOptions();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoPreview, setPhotoPreview] = useState<string[]>(draft.photoUrls || []);

  // ---- Quantity Done ----
  const quantityDone = draft.quantityDone || 0;
  const unit = draft.unit || '';

  // ---- Weather ----
  const selectedWeather = draft.weather || [];

  const toggleWeather = (id: string) => {
    const next = selectedWeather.includes(id)
      ? selectedWeather.filter(w => w !== id)
      : [...selectedWeather, id];
    onUpdate({ weather: next });
  };

  // ---- Photos ----
  const handlePhotoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newPreviews: string[] = [];
    const newUrls: string[] = [...(draft.photoUrls || [])];

    for (const file of Array.from(files).slice(0, 4 - newUrls.length)) {
      // Create preview
      const url = URL.createObjectURL(file);
      newPreviews.push(url);
      // TODO: Upload to Firebase Storage in Phase 4
      newUrls.push(file.name); // placeholder until upload
    }

    setPhotoPreview(prev => [...prev, ...newPreviews]);
    onUpdate({ photoUrls: newUrls });
  };

  const removePhoto = (idx: number) => {
    const urls = [...(draft.photoUrls || [])];
    const previews = [...photoPreview];
    urls.splice(idx, 1);
    previews.splice(idx, 1);
    if (photoPreview[idx]) URL.revokeObjectURL(photoPreview[idx]);
    setPhotoPreview(previews);
    onUpdate({ photoUrls: urls });
  };

  const canProceed = quantityDone > 0;

  return (
    <StepContainer
      title={t('input.step4Title')}
      subtitle={t('input.step4Sub')}
      onBack={onBack}
      nextLabel={t('common.submit')}
      onNext={onNext}
      nextDisabled={!canProceed}
    >
      <div className="space-y-6">
        {/* ---- QUANTITY DONE ---- */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
            📐 {t('input.quantityDone')}
          </h3>

          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                type="number"
                min={0}
                step={0.01}
                placeholder="0"
                value={quantityDone || ''}
                onChange={e => onUpdate({ quantityDone: Number(e.target.value) })}
              />
            </div>
            <div className="w-28">
              <Input
                placeholder={lang === 'zh' ? '單位' : 'Unit'}
                value={unit}
                onChange={e => onUpdate({ unit: e.target.value })}
              />
            </div>
          </div>

          {/* Quick quantity buttons */}
          <div className="flex gap-2 mt-2">
            {[10, 50, 100, 200, 500].map(qty => (
              <button
                key={qty}
                onClick={() => onUpdate({ quantityDone: qty })}
                className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-amber-400 hover:text-amber-600 transition-colors"
              >
                +{qty}
              </button>
            ))}
          </div>
        </Card>

        {/* ---- WEATHER ---- */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
            🌤️ {t('input.weather')}
          </h3>

          {weatherLoading ? (
            <p className="text-sm text-gray-400">{t('common.loading')}</p>
          ) : (
            <div className="space-y-2">
              {weatherOptions.map(wo => {
                const isSelected = selectedWeather.includes(wo.id);
                return (
                  <button
                    key={wo.id}
                    onClick={() => toggleWeather(wo.id)}
                    className={`
                      w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all
                      ${isSelected
                        ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    <span className="text-xl">{wo.icon || '🌤️'}</span>
                    <span className={`text-sm font-medium ${
                      isSelected ? 'text-blue-700 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'
                    }`}>
                      {lang === 'zh' ? wo.nameZh : wo.nameEn}
                    </span>
                    {wo.isSignal && (
                      <Badge variant={wo.severity === 'black' ? 'red' : wo.severity === 'red' ? 'yellow' : 'blue'}>
                        {wo.severity?.toUpperCase()}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* ---- PHOTOS ---- */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              📷 {t('input.photos')}
            </h3>
            <span className="text-xs text-gray-400">{photoPreview.length}/4</span>
          </div>

          {/* Photo Grid */}
          <div className="grid grid-cols-4 gap-2 mb-3">
            {photoPreview.map((url, idx) => (
              <div key={idx} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => removePhoto(idx)}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center shadow"
                >
                  ✕
                </button>
              </div>
            ))}

            {/* Add Photo Button */}
            {photoPreview.length < 4 && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center text-gray-400 hover:border-amber-400 hover:text-amber-500 transition-colors"
              >
                <span className="text-2xl">+</span>
                <span className="text-[10px]">{t('input.addPhoto')}</span>
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            onChange={handlePhotoCapture}
            className="hidden"
          />
        </Card>

        {/* ---- REMARKS ---- */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
            📝 {t('input.remarks')}
          </h3>
          <textarea
            value={draft.remarks || ''}
            onChange={e => onUpdate({ remarks: e.target.value })}
            placeholder={t('input.remarksPh')}
            rows={4}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-base resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          />
        </Card>
      </div>
    </StepContainer>
  );
}