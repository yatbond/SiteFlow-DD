import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context';
import { useI18n } from '../shared/i18n';
import { Button, Card, Input } from '../shared/components/UI';

export function LoginScreen() {
  const { t, lang } = useI18n();
  const { loginWithEmail, loginWithPin } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'foreman' | 'manager'>('foreman');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePinLogin = async () => {
    setError('');
    if (!phone || !pin) {
      setError(t('common.required'));
      return;
    }
    setIsLoading(true);
    try {
      await loginWithPin(phone, pin);
      localStorage.setItem('siteflow_lang', lang);
      navigate('/');
    } catch (err: any) {
      const msg = err.message || '';
      if (msg.includes('locked-out')) {
        const mins = msg.split(':')[1] || '30';
        setError(t('auth.lockedOut', { min: mins }));
      } else if (msg.includes('wrong-pin')) {
        setError(t('auth.wrongPin'));
      } else if (msg.includes('user-not-found')) {
        setError(t('common.error'));
      } else {
        setError(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    setError('');
    if (!email || !password) {
      setError(t('common.required'));
      return;
    }
    setIsLoading(true);
    try {
      await loginWithEmail(email, password);
      navigate('/');
    } catch (err: any) {
      const msg = err.message || '';
      if (msg.includes('domain-error')) {
        setError(t('auth.domainError'));
      } else {
        setError(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, handler: () => void) => {
    if (e.key === 'Enter') handler();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md" padding="lg">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-3xl">🏗️</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('app.name')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {t('app.tagline')}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex rounded-lg bg-gray-100 dark:bg-gray-700 p-1 mb-6">
          <button
            className={`flex-1 py-2.5 rounded-md text-sm font-medium transition-all ${
              mode === 'foreman'
                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400'
            }`}
            onClick={() => { setMode('foreman'); setError(''); }}
          >
            📱 {t('auth.loginAsForeman')}
          </button>
          <button
            className={`flex-1 py-2.5 rounded-md text-sm font-medium transition-all ${
              mode === 'manager'
                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400'
            }`}
            onClick={() => { setMode('manager'); setError(''); }}
          >
            💼 {t('auth.loginAsManager')}
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Foreman Login — Phone + PIN */}
        {mode === 'foreman' && (
          <div className="space-y-4">
            <Input
              label={t('auth.phone')}
              type="tel"
              placeholder="+852 9XXX XXXX"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              onKeyDown={e => handleKeyDown(e, handlePinLogin)}
            />
            <Input
              label={t('auth.pin')}
              type="password"
              placeholder="••••"
              maxLength={4}
              value={pin}
              onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              onKeyDown={e => handleKeyDown(e, handlePinLogin)}
            />
            <Button
              fullWidth
              size="lg"
              onClick={handlePinLogin}
              disabled={isLoading}
            >
              {isLoading ? t('common.loading') : t('auth.login')}
            </Button>
          </div>
        )}

        {/* Manager Login — Corporate Email */}
        {mode === 'manager' && (
          <div className="space-y-4">
            <Input
              label={t('auth.email')}
              type="email"
              placeholder="name@chunwo.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => handleKeyDown(e, handleEmailLogin)}
            />
            <Input
              label={t('auth.password')}
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => handleKeyDown(e, handleEmailLogin)}
            />
            <Button
              fullWidth
              size="lg"
              onClick={handleEmailLogin}
              disabled={isLoading}
            >
              {isLoading ? t('common.loading') : t('auth.login')}
            </Button>
          </div>
        )}

        {/* Domain hint */}
        {mode === 'manager' && (
          <p className="text-xs text-center mt-4 text-gray-400 dark:text-gray-500">
            @chunwo.com · @asiaalliedgroup.com
          </p>
        )}
      </Card>
    </div>
  );
}