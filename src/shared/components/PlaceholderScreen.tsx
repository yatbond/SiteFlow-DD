import { useI18n } from '../i18n';
import { Spinner } from './UI';

interface PlaceholderScreenProps {
  title: string;
}

export function PlaceholderScreen({ title }: PlaceholderScreenProps) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="text-6xl mb-4">🏗️</div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        {title}
      </h2>
      <p className="text-gray-500 dark:text-gray-400">
        {t('common.loading')}
      </p>
    </div>
  );
}