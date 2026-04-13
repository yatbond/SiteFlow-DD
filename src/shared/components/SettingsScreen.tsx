import { useI18n } from '../i18n';
import { useTheme } from '../theme';
import { useAuth } from '../../auth/context';
import { Card, Button, Select } from './UI';

export function SettingsScreen() {
  const { t, lang, setLang } = useI18n();
  const { theme, setTheme } = useTheme();
  const { logout } = useAuth();

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        {t('nav.settings')}
      </h2>

      {/* Language */}
      <Card>
        <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
          {t('settings.language')}
        </h3>
        <div className="flex gap-3">
          <Button
            variant={lang === 'en' ? 'primary' : 'secondary'}
            onClick={() => setLang('en')}
            fullWidth
          >
            {t('settings.english')}
          </Button>
          <Button
            variant={lang === 'zh' ? 'primary' : 'secondary'}
            onClick={() => setLang('zh')}
            fullWidth
          >
            {t('settings.chinese')}
          </Button>
        </div>
      </Card>

      {/* Theme */}
      <Card>
        <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
          {t('settings.theme')}
        </h3>
        <div className="flex gap-3">
          <Button
            variant={theme === 'light' ? 'primary' : 'secondary'}
            onClick={() => setTheme('light')}
            fullWidth
          >
            ☀️ {t('settings.light')}
          </Button>
          <Button
            variant={theme === 'dark' ? 'primary' : 'secondary'}
            onClick={() => setTheme('dark')}
            fullWidth
          >
            🌙 {t('settings.dark')}
          </Button>
        </div>
      </Card>

      {/* Timezone */}
      <Card>
        <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
          {t('settings.timezone')}
        </h3>
        <Select
          value="Asia/Hong_Kong"
          options={[
            { value: 'Asia/Hong_Kong', label: 'HKT (UTC+8)', labelZh: 'HKT (UTC+8)' },
            { value: 'Asia/Tokyo', label: 'JST (UTC+9)', labelZh: 'JST (UTC+9)' },
            { value: 'Asia/Singapore', label: 'SGT (UTC+8)', labelZh: 'SGT (UTC+8)' },
            { value: 'UTC', label: 'UTC', labelZh: 'UTC' },
          ]}
          onChange={() => {/* TODO: persist timezone setting */}}
        />
      </Card>

      {/* Logout */}
      <Card>
        <Button variant="danger" fullWidth onClick={logout}>
          {t('auth.logout')}
        </Button>
      </Card>
    </div>
  );
}