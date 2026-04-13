import { useState, type ReactNode } from 'react';
import { useI18n } from '../../shared/i18n';

interface StepIndicatorProps {
  steps: Array<{ key: string; label: string; labelZh: string }>;
  currentStep: number;
  completedSteps: Set<number>;
}

export function StepIndicator({ steps, currentStep, completedSteps }: StepIndicatorProps) {
  const { lang } = useI18n();

  return (
    <div className="flex items-center justify-between w-full px-2 py-3">
      {steps.map((step, idx) => {
        const isComplete = completedSteps.has(idx);
        const isCurrent = idx === currentStep;
        const label = lang === 'zh' ? step.labelZh : step.label;

        return (
          <div key={step.key} className="flex items-center flex-1">
            {/* Circle */}
            <div className={`
              flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-all shrink-0
              ${isComplete ? 'bg-green-500 text-white' : ''}
              ${isCurrent ? 'bg-amber-500 text-gray-900 ring-4 ring-amber-200 dark:ring-amber-900' : ''}
              ${!isComplete && !isCurrent ? 'bg-gray-200 dark:bg-gray-700 text-gray-400' : ''}
            `}>
              {isComplete ? '✓' : idx + 1}
            </div>

            {/* Label (hidden on small screens) */}
            <span className={`
              ml-1.5 text-xs font-medium hidden sm:inline truncate
              ${isCurrent ? 'text-amber-600 dark:text-amber-400' : ''}
              ${isComplete ? 'text-green-600 dark:text-green-400' : ''}
              ${!isComplete && !isCurrent ? 'text-gray-400' : ''}
            `}>
              {label}
            </span>

            {/* Connector line */}
            {idx < steps.length - 1 && (
              <div className={`
                flex-1 h-0.5 mx-2
                ${completedSteps.has(idx) ? 'bg-green-400' : 'bg-gray-200 dark:bg-gray-700'}
              `} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---- Step Container ----

interface StepContainerProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  showBack?: boolean;
}

export function StepContainer({
  title,
  subtitle,
  children,
  onBack,
  onNext,
  nextLabel,
  nextDisabled = false,
  showBack = true,
}: StepContainerProps) {
  const { t } = useI18n();

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h2>
        {subtitle && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
        )}
      </div>

      {/* Content — scrollable */}
      <div className="flex-1 overflow-y-auto pb-4">
        {children}
      </div>

      {/* Footer — sticky buttons */}
      <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 pt-3 pb-2 -mx-4 px-4 mt-4">
        <div className="flex gap-3">
          {showBack && onBack && (
            <button
              onClick={onBack}
              className="flex-1 h-12 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              {t('common.back')}
            </button>
          )}
          {onNext && (
            <button
              onClick={onNext}
              disabled={nextDisabled}
              className={`
                flex-1 h-12 rounded-lg font-medium transition-all active:scale-[0.98]
                ${nextDisabled
                  ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                  : 'bg-amber-500 hover:bg-amber-600 text-gray-900 dark:bg-amber-500 dark:hover:bg-amber-400'
                }
              `}
            >
              {nextLabel || t('common.next')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}