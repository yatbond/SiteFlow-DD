import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { I18nProvider } from './shared/i18n';
import { ThemeProvider } from './shared/theme';
import { AuthProvider, useAuth } from './auth';
import { AppLayout } from './shared/components/AppLayout';
import { LoginScreen } from './auth/LoginScreen';
import { PinChangeScreen } from './auth/PinChangeScreen';
import { SettingsScreen } from './shared/components/SettingsScreen';
import { PlaceholderScreen } from './shared/components/PlaceholderScreen';
import { ErrorBoundary } from './shared/components/ErrorBoundary';
import { ReportWizard } from './features/input/ReportWizard';
import { DashboardTable } from './features/dashboard';
import { CSVExport } from './features/export';
import { UserManagement, ReferenceDataManager } from './features/admin';
import { MyReports } from './features/reports/MyReports';
import { DashboardChart } from './features/dashboard/pages/DashboardChart';
import { TargetAnalysis } from './features/dashboard/pages/TargetAnalysis';
import { DuplicateResolution } from './features/dashboard/pages/DuplicateResolution';
import { BaselineSettings } from './features/dashboard/pages/BaselineSettings';
import type { UserRole } from './types';

// Role-based route guard
function RoleRoute({ allowed, children }: { allowed: UserRole[]; children: React.ReactNode }) {
  const { role, isLoading } = useAuth();
  if (isLoading) return <LoadingScreen />;
  if (!role) return <Navigate to="/login" replace />;
  if (!allowed.includes(role)) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

// Foreman routes
function ForemanRoutes() {
  return (
    <RoleRoute allowed={['foreman', 'subcontractor']}>
      <Routes>
        <Route path="/input" element={<ReportWizard />} />
        <Route path="/input/confirm" element={<PlaceholderScreen title="✓ Report Submitted" />} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/change-pin" element={<PinChangeScreen />} />
        <Route path="/settings" element={<SettingsScreen />} />
        <Route path="*" element={<Navigate to="/input" replace />} />
      </Routes>
    </RoleRoute>
  );
}

// Manager routes
function ManagerRoutes() {
  return (
    <RoleRoute allowed={['manager']}>
      <Routes>
        <Route path="/dashboard" element={<DashboardTable />} />
        <Route path="/dashboard/chart" element={<DashboardChart />} />
        <Route path="/dashboard/target" element={<TargetAnalysis />} />
        <Route path="/dashboard/duplicates" element={<DuplicateResolution />} />
        <Route path="/dashboard/baselines" element={<BaselineSettings />} />
        <Route path="/settings" element={<SettingsScreen />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </RoleRoute>
  );
}

// Estimator routes (same dashboard, read-only + export)
function EstimatorRoutes() {
  return (
    <RoleRoute allowed={['estimator']}>
      <Routes>
        <Route path="/dashboard" element={<DashboardTable />} />
        <Route path="/dashboard/chart" element={<DashboardChart />} />
        <Route path="/export" element={<CSVExport />} />
        <Route path="/settings" element={<SettingsScreen />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </RoleRoute>
  );
}

// Superuser routes
function SuperuserRoutes() {
  return (
    <RoleRoute allowed={['superuser']}>
      <Routes>
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/refdata" element={<ReferenceDataManager />} />
        <Route path="/admin/projects" element={<PlaceholderScreen title="Project Management" />} />
        <Route path="/admin/audit" element={<PlaceholderScreen title="Audit Log" />} />
        <Route path="/dashboard" element={<DashboardTable />} />
        <Route path="/settings" element={<SettingsScreen />} />
        <Route path="*" element={<Navigate to="/admin/users" replace />} />
      </Routes>
    </RoleRoute>
  );
}

// Root router — directs based on role after login
function AuthenticatedRouter() {
  const { role, appUser } = useAuth();

  if (!role || !appUser) {
    return <Navigate to="/login" replace />;
  }

  // Force PIN change for new foremen/subcons
  const needsPinChange = (role === 'foreman' || role === 'subcontractor') &&
    localStorage.getItem('siteflow_pin_changed') !== 'true';

  if (needsPinChange && !window.location.pathname.includes('change-pin')) {
    return <Navigate to="/change-pin" replace />;
  }

  const defaultPaths: Record<UserRole, string> = {
    foreman: '/input',
    subcontractor: '/input',
    estimator: '/dashboard',
    manager: '/dashboard',
    superuser: '/admin/users',
  };

  if (window.location.pathname === '/' || window.location.pathname === '/login') {
    return <Navigate to={defaultPaths[role]} replace />;
  }

  return (
    <AppLayout>
      <ForemanRoutes />
      <ManagerRoutes />
      <EstimatorRoutes />
      <SuperuserRoutes />
    </AppLayout>
  );
}

function LoadingScreen() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <div className="h-12 w-12 border-4 border-gray-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">Loading SiteFlow...</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
    <BrowserRouter>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <Routes>
              <Route path="/login" element={<LoginScreen />} />
              <Route path="/*" element={<AuthenticatedRouter />} />
            </Routes>
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </BrowserRouter>
    </ErrorBoundary>
  );
}
