import { type ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/context';
import { useI18n } from '../i18n';
import { useTheme } from '../theme';
import { SyncIndicator } from './UI';

export function AppLayout({ children }: { children: ReactNode }) {
  const { appUser, logout } = useAuth();
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const role = appUser?.role;
  const isForeman = role === 'foreman' || role === 'subcontractor';
  const isManager = role === 'manager';
  const isEstimator = role === 'estimator';
  const isSuperuser = role === 'superuser';

  const navItems = [
    ...(isForeman ? [
      { path: '/input', icon: '📝', label: t('nav.input') },
      { path: '/my-reports', icon: '📋', label: t('nav.myReports') },
    ] : []),
    ...((isManager || isEstimator) ? [
      { path: '/dashboard', icon: '📊', label: t('nav.dashboard') },
    ] : []),
    ...(isEstimator ? [
      { path: '/export', icon: '📤', label: t('nav.export') },
    ] : []),
    ...(isSuperuser ? [
      { path: '/admin/users', icon: '👥', label: t('admin.users') },
      { path: '/admin/refdata', icon: '📚', label: t('admin.refData') },
      { path: '/admin/projects', icon: '🏗️', label: t('admin.projects') },
      { path: '/admin/audit', icon: '📝', label: t('admin.auditLog') },
      { path: '/dashboard', icon: '📊', label: t('nav.dashboard') },
    ] : []),
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Left: Logo + Title */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
              <span className="text-lg">🏗️</span>
            </div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">
              SiteFlow
            </h1>
          </div>

          {/* Center: Sync Status */}
          <div className="hidden sm:flex">
            <SyncIndicator status="synced" />
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
              className="px-2 py-1 rounded text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              {lang === 'en' ? '中' : 'EN'}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggle}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>

            {/* Settings */}
            <button
              onClick={() => navigate('/settings')}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              ⚙️
            </button>

            {/* User Badge */}
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-gray-200 dark:border-gray-600">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {appUser?.nameEn || 'User'}
              </span>
              <button
                onClick={logout}
                className="text-xs text-gray-400 hover:text-red-500 transition-colors"
              >
                {t('auth.logout')}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Sidebar (desktop) */}
        {navItems.length > 0 && (
          <nav className="hidden md:flex flex-col w-56 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-3 space-y-1">
            {navItems.map(item => {
              const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto p-4 md:p-6">
            {children}
          </div>
        </main>
      </div>

      {/* Bottom Nav (mobile) */}
      <nav className="md:hidden sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg">
        <div className="flex justify-around py-1">
          {navItems.slice(0, 4).map(item => {
            const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-lg transition-all min-w-[64px] ${
                  isActive
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-[10px] font-medium leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}