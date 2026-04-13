import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context';
import { useI18n } from '../shared/i18n';
import { Button, Card, Input } from '../shared/components/UI';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

export function PinChangeScreen() {
  const { t } = useI18n();
  const { appUser } = useAuth();
  const navigate = useNavigate();

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChangePin = async () => {
    setError('');
    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      setError(t('auth.newPin'));
      return;
    }
    if (newPin !== confirmPin) {
      setError(t('auth.pinMismatch'));
      return;
    }
    setIsLoading(true);
    try {
      if (appUser?.uid) {
        // In production: hash the PIN via Cloud Function
        await updateDoc(doc(db, 'users', appUser.uid), {
          pinHash: newPin, // simplified; production uses bcrypt
        });
        localStorage.setItem('siteflow_pin_changed', 'true');
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-sm" padding="lg">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-amber-500 rounded-xl flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">🔐</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {t('auth.changePin')}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t('auth.newPin')}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <Input
            label={t('auth.newPin')}
            type="password"
            placeholder="••••"
            maxLength={4}
            value={newPin}
            onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          />
          <Input
            label={t('auth.confirmPin')}
            type="password"
            placeholder="••••"
            maxLength={4}
            value={confirmPin}
            onChange={e => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          />
          <Button
            fullWidth
            size="lg"
            onClick={handleChangePin}
            disabled={isLoading || !newPin || !confirmPin}
          >
            {isLoading ? t('common.loading') : t('common.save')}
          </Button>
        </div>
      </Card>
    </div>
  );
}