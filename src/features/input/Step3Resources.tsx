import { useState, useMemo } from 'react';
import { useI18n } from '../../shared/i18n';
import { useLaborRoles, usePlantCatalog, useConstraints } from '../../data';
import { Card, Button } from '../../shared/components/UI';
import { StepContainer } from './StepIndicator';
import type { ReportDraft, LabourEntry, PlantEntry } from '../../types';

interface Props {
  draft: Partial<ReportDraft>;
  onUpdate: (updates: Partial<ReportDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step3Resources({ draft, onUpdate, onBack, onNext }: Props) {
  const { t, lang } = useI18n();
  const { laborRoles } = useLaborRoles();
  const { plantCatalog } = usePlantCatalog();
  const { constraints, constraintsByCategory } = useConstraints();

  const labour = draft.labour || [];
  const plants = draft.plants || [];
  const selectedConstraints = draft.constraints || [];

  // ---- Labour Management ----
  const addLabour = () => {
    const next = [...labour, { roleId: '', headcount: 0, hours: 8.5, isPresent: true }];
    onUpdate({ labour: next });
  };

  const updateLabour = (idx: number, updates: Partial<LabourEntry>) => {
    const next = [...labour];
    next[idx] = { ...next[idx], ...updates };
    onUpdate({ labour: next });
  };

  const removeLabour = (idx: number) => {
    onUpdate({ labour: labour.filter((_, i) => i !== idx) });
  };

  // ---- Plant Management (Cascading: Category → Brand → Model) ----
  // Group plants by category
  const plantsByCategory = useMemo(() => {
    const map = new Map<string, typeof plantCatalog>();
    for (const p of plantCatalog) {
      const cat = lang === 'zh' ? (p.categoryZh || p.category) : (p.categoryEn || p.category);
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(p);
    }
    return map;
  }, [plantCatalog, lang]);

  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedBrand, setSelectedBrand] = useState<string>('');

  // Brands available for the selected category
  const brandsForCategory = useMemo(() => {
    if (!selectedCategory) return [];
    const cat = selectedCategory;
    const plantsInCat = plantCatalog.filter(p =>
      (lang === 'zh' ? (p.categoryZh || p.category) : (p.categoryEn || p.category)) === cat
    );
    return [...new Set(plantsInCat.map(p => p.brand))];
  }, [selectedCategory, plantCatalog, lang]);

  // Models available for the selected brand
  const modelsForBrand = useMemo(() => {
    if (!selectedBrand) return [];
    const cat = selectedCategory;
    return plantCatalog.filter(p =>
      (lang === 'zh' ? (p.categoryZh || p.category) : (p.categoryEn || p.category)) === cat &&
      p.brand === selectedBrand
    );
  }, [selectedCategory, selectedBrand, plantCatalog, lang]);

  const addPlant = () => {
    const next = [...plants, { catalogId: '', hours: 0, isOperational: true }];
    onUpdate({ plants: next });
  };

  const updatePlant = (idx: number, updates: Partial<PlantEntry>) => {
    const next = [...plants];
    next[idx] = { ...next[idx], ...updates };
    onUpdate({ plants: next });
  };

  const removePlant = (idx: number) => {
    onUpdate({ plants: plants.filter((_, i) => i !== idx) });
  };

  // Handle plant selection: reset brand when category changes, reset model when brand changes
  const handleCategoryChange = (idx: number, category: string) => {
    setSelectedCategory(category);
    setSelectedBrand('');
    updatePlant(idx, { catalogId: '' });
  };

  const handleBrandChange = (idx: number, brand: string) => {
    setSelectedBrand(brand);
    updatePlant(idx, { catalogId: '' });
  };

  const handleModelChange = (idx: number, catalogId: string) => {
    updatePlant(idx, { catalogId });
  };

  // ---- Constraint Toggle ----
  const toggleConstraint = (id: string) => {
    const next = selectedConstraints.includes(id)
      ? selectedConstraints.filter(c => c !== id)
      : [...selectedConstraints, id];
    onUpdate({ constraints: next });
  };

  const canProceed = labour.some(l => l.roleId && l.headcount > 0);

  // Group labour roles by category
  const labourByCategory = laborRoles.reduce((acc, role) => {
    const cat = role.category || 'general';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(role);
    return acc;
  }, {} as Record<string, typeof laborRoles>);

  // Resolve plant display name from catalogId
  const plantName = (catalogId: string) => {
    const p = plantCatalog.find(pc => pc.id === catalogId);
    return p ? `${p.brand} ${p.model}` : '';
  };

  return (
    <StepContainer
      title={t('input.step3Title')}
      subtitle={t('input.step3Sub')}
      onBack={onBack}
      onNext={onNext}
      nextDisabled={!canProceed}
    >
      <div className="space-y-6">
        {/* ---- LABOUR ---- */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              👷 {t('input.labour')}
            </h3>
            <button
              onClick={addLabour}
              className="px-3 py-1.5 text-sm rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors"
            >
              + {t('common.add')}
            </button>
          </div>

          {labour.map((entry, idx) => (
            <div key={idx} className="flex gap-2 items-start mb-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-900">
              <div className="flex-1">
                <select
                  value={entry.roleId}
                  onChange={e => updateLabour(idx, { roleId: e.target.value })}
                  className="w-full h-10 px-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
                >
                  <option value="">{t('input.selectRole')}</option>
                  {Object.entries(labourByCategory).map(([cat, roles]) => (
                    <optgroup key={cat} label={cat}>
                      {roles.map(r => (
                        <option key={r.id} value={r.id}>
                          {lang === 'zh' ? r.nameZh : r.nameEn}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div className="w-20">
                <input
                  type="number"
                  min={0}
                  value={entry.headcount || ''}
                  onChange={e => updateLabour(idx, { headcount: Number(e.target.value) })}
                  placeholder={lang === 'zh' ? '人數' : 'Qty'}
                  className="w-full h-10 px-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-center"
                />
              </div>
              <div className="w-20">
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={entry.hours || ''}
                  onChange={e => updateLabour(idx, { hours: Number(e.target.value) })}
                  placeholder="Hrs"
                  className="w-full h-10 px-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-center"
                />
              </div>
              <button
                onClick={() => removeLabour(idx)}
                className="text-red-400 hover:text-red-600 p-1 text-lg"
              >
                ✕
              </button>
            </div>
          ))}

          {labour.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-3">{t('input.noLabour')}</p>
          )}
        </Card>

        {/* ---- PLANT (Cascading: Category → Brand → Model) ---- */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              🏗️ {t('input.plant')}
            </h3>
            <button
              onClick={addPlant}
              className="px-3 py-1.5 text-sm rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              + {t('common.add')}
            </button>
          </div>

          {plants.map((entry, idx) => {
            const selectedPlant = plantCatalog.find(pc => pc.id === entry.catalogId);
            const plantCat = selectedPlant
              ? (lang === 'zh' ? (selectedPlant.categoryZh || selectedPlant.category) : (selectedPlant.categoryEn || selectedPlant.category))
              : selectedCategory;
            const plantBrand = selectedPlant?.brand || selectedBrand;

            // Compute brands and models for THIS row's current selection
            const rowBrands = plantCat
              ? [...new Set(plantCatalog
                  .filter(p => (lang === 'zh' ? (p.categoryZh || p.category) : (p.categoryEn || p.category)) === plantCat)
                  .map(p => p.brand))]
              : [];
            const rowModels = plantBrand
              ? plantCatalog.filter(p =>
                  (lang === 'zh' ? (p.categoryZh || p.category) : (p.categoryEn || p.category)) === plantCat &&
                  p.brand === plantBrand
                )
              : [];

            return (
              <div key={idx} className="mb-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-900">
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {/* Category */}
                  <select
                    value={plantCat}
                    onChange={e => {
                      setSelectedCategory(e.target.value);
                      setSelectedBrand('');
                      updatePlant(idx, { catalogId: '' });
                    }}
                    className="h-10 px-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
                  >
                    <option value="">{lang === 'zh' ? '類別' : 'Category'}</option>
                    {[...plantsByCategory.keys()].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>

                  {/* Brand */}
                  <select
                    value={plantBrand}
                    onChange={e => {
                      setSelectedBrand(e.target.value);
                      updatePlant(idx, { catalogId: '' });
                    }}
                    className="h-10 px-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
                    disabled={!plantCat}
                  >
                    <option value="">{lang === 'zh' ? '品牌' : 'Brand'}</option>
                    {rowBrands.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>

                  {/* Model */}
                  <select
                    value={entry.catalogId}
                    onChange={e => updatePlant(idx, { catalogId: e.target.value })}
                    className="h-10 px-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
                    disabled={!plantBrand}
                  >
                    <option value="">{lang === 'zh' ? '型號' : 'Model'}</option>
                    {rowModels.map(m => (
                      <option key={m.id} value={m.id}>{m.model}</option>
                    ))}
                  </select>
                </div>

                {/* Hours + Operational + Remove */}
                <div className="flex gap-2 items-center">
                  <div className="w-20">
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={entry.hours || ''}
                      onChange={e => updatePlant(idx, { hours: Number(e.target.value) })}
                      placeholder="Hrs"
                      className="w-full h-10 px-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-center"
                    />
                  </div>
                  <button
                    onClick={() => updatePlant(idx, { isOperational: !entry.isOperational })}
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      entry.isOperational
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700'
                        : 'bg-red-100 dark:bg-red-900/30 text-red-700'
                    }`}
                  >
                    {entry.isOperational ? '✓' : '✕'}
                  </button>
                  <button
                    onClick={() => removePlant(idx)}
                    className="text-red-400 hover:text-red-600 p-1 text-lg"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}

          {plants.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-3">{t('input.noPlant')}</p>
          )}
        </Card>

        {/* ---- CONSTRAINTS ---- */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
            ⚠️ {t('input.constraints')}
          </h3>

          {Object.entries(constraintsByCategory).map(([category, items]) => (
            <div key={category} className="mb-3">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1.5">
                {category}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {items.map(c => {
                  const selected = selectedConstraints.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => toggleConstraint(c.id)}
                      className={`
                        px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                        ${selected
                          ? 'border-orange-400 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400'
                          : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300'
                        }
                      `}
                    >
                      {c.icon && <span className="mr-1">{c.icon}</span>}
                      {lang === 'zh' ? c.nameZh : c.nameEn}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </Card>
      </div>
    </StepContainer>
  );
}