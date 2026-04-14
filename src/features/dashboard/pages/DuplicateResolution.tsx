import { useState, useEffect } from 'react';
import { useI18n } from '../../../shared/i18n';
import { db } from '../../../db/dexie';
import { Card, Badge, EmptyState, Spinner, Button } from '../../../shared/components/UI';
import type { Report } from '../../../types';

export function DuplicateResolution() {
  const { t: _t } = useI18n();
  const [duplicates, setDuplicates] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const all = await db.reports.toArray();
        setDuplicates(all.filter(r => r.isDuplicate && r.status === 'pendingResolution'));
      } catch (e) { console.warn(e); } finally { setIsLoading(false); }
    };
    load();
  }, []);

  const handleResolve = async (id: string, action: 'adopted' | 'separate') => {
    try {
      await db.reports.update(id, { status: action === 'adopted' ? 'adopted' : 'submitted' });
      setDuplicates(prev => prev.filter(r => r.id !== id));
    } catch (e) { console.warn(e); }
  };

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (duplicates.length === 0) return <EmptyState message="No duplicates to resolve" />;

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-bold text-gray-900 dark:text-white">🔄 Duplicate Resolution</h1>
      <div className="space-y-3">
        {duplicates.map(r => (
          <Card key={r.id} padding="sm">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{r.date} — {r.workFront}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Foreman: {(r.foremanId ?? '')} · {r.quantityDone} {(r.unit ?? '')}</p>
              </div>
              <Badge variant="yellow">⚠</Badge>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="primary" onClick={() => handleResolve(r.id!, 'adopted')}>Adopt</Button>
              <Button size="sm" variant="secondary" onClick={() => handleResolve(r.id!, 'separate')}>Separate</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
