import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useI18n } from '../../shared/i18n';
import { Card, Input, Button, Badge, Select } from '../../shared/components/UI';
import type { Trade, PlantCatalog, LaborRole, Constraint } from '../../types';

export function ReferenceDataManager() {
  const { t, lang } = useI18n();
  const [activeTab, setActiveTab] = useState<'trades' | 'plants' | 'labour' | 'constraints'>('trades');
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState<Record<string, string>>({});

  const collections: Record<string, string> = {
    trades: 'trades',
    plants: 'plantCatalog',
    labour: 'laborRoles',
    constraints: 'constraints',
  };

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const colName = collections[activeTab];
      const snap = await getDocs(collection(db, colName));
      setItems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error('Failed to load ref data', e);
    } finally {
      setIsLoading(false);
    }
  }, [activeTab]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    try {
      const colName = collections[activeTab];
      const data = { ...newItem, active: true, createdAt: new Date().toISOString() };
      await addDoc(collection(db, colName), data);
      setShowAdd(false);
      setNewItem({});
      load();
    } catch (e) {
      console.error('Failed to add item', e);
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    try {
      const colName = collections[activeTab];
      await updateDoc(doc(db, colName, id), { active: !current });
      load();
    } catch (e) {
      console.error('Failed to toggle', e);
    }
  };

  const tabs = [
    { key: 'trades' as const, label: 'Trades', labelZh: '工種' },
    { key: 'plants' as const, label: 'Plants', labelZh: '機械' },
    { key: 'labour' as const, label: 'Labour', labelZh: '人力' },
    { key: 'constraints' as const, label: 'Constraints', labelZh: '制約' },
  ];

  const fields: Record<string, Array<{ key: string; label: string; labelZh: string }>> = {
    trades: [
      { key: 'code', label: 'Code', labelZh: '編號' },
      { key: 'nameEn', label: 'Name (EN)', labelZh: '名稱(英)' },
      { key: 'nameZh', label: 'Name (ZH)', labelZh: '名稱(中)' },
      { key: 'category', label: 'Category', labelZh: '類別' },
    ],
    plants: [
      { key: 'type', label: 'Type', labelZh: '類型' },
      { key: 'nameEn', label: 'Name (EN)', labelZh: '名稱(英)' },
      { key: 'nameZh', label: 'Name (ZH)', labelZh: '名稱(中)' },
      { key: 'brand', label: 'Brand', labelZh: '品牌' },
    ],
    labour: [
      { key: 'code', label: 'Code', labelZh: '編號' },
      { key: 'nameEn', label: 'Name (EN)', labelZh: '名稱(英)' },
      { key: 'nameZh', label: 'Name (ZH)', labelZh: '名稱(中)' },
      { key: 'category', label: 'Category', labelZh: '類別' },
    ],
    constraints: [
      { key: 'nameEn', label: 'Name (EN)', labelZh: '名稱(英)' },
      { key: 'nameZh', label: 'Name (ZH)', labelZh: '名稱(中)' },
      { key: 'category', label: 'Category', labelZh: '類別' },
      { key: 'icon', label: 'Icon', labelZh: '圖標' },
    ],
  };

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          📚 {t('admin.refData')}
        </h2>
        <Button onClick={() => setShowAdd(!showAdd)} size="sm">
          + {lang === 'zh' ? '新增' : 'Add'}
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setShowAdd(false); setNewItem({}); }}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            {lang === 'zh' ? tab.labelZh : tab.label}
          </button>
        ))}
      </div>

      {/* Add Form */}
      {showAdd && (
        <Card>
          <div className="grid grid-cols-2 gap-3">
            {fields[activeTab]?.map(f => (
              <Input
                key={f.key}
                placeholder={lang === 'zh' ? f.labelZh : f.label}
                value={newItem[f.key] || ''}
                onChange={e => setNewItem(prev => ({ ...prev, [f.key]: e.target.value }))}
              />
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            <Button onClick={handleAdd} variant="primary" size="sm">Save</Button>
            <Button onClick={() => setShowAdd(false)} variant="ghost" size="sm">{t('common.cancel')}</Button>
          </div>
        </Card>
      )}

      {/* Data Table */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                {fields[activeTab]?.map(f => (
                  <th key={f.key} className="px-3 py-2 text-left font-medium text-gray-500">
                    {lang === 'zh' ? f.labelZh : f.label}
                  </th>
                ))}
                <th className="px-3 py-2 text-center font-medium text-gray-500">Active</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item: any) => (
                <tr key={item.id} className="border-b border-gray-100 dark:border-gray-800">
                  {fields[activeTab]?.map(f => (
                    <td key={f.key} className="px-3 py-2 text-gray-900 dark:text-white">
                      {item[f.key] || '—'}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-center">
                    <button onClick={() => toggleActive(item.id, item.active)}>
                      <Badge variant={item.active ? 'green' : 'red'}>
                        {item.active ? '✓' : '✕'}
                      </Badge>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {isLoading && <div className="p-4 text-center text-gray-400">{t('common.loading')}</div>}
      </Card>
    </div>
  );
}