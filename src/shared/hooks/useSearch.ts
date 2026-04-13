import { useState, useMemo } from 'react';
import { useI18n } from '../i18n';

// ---- Bilingual Keyword Search ----
// Searches both EN and 繁體中文 fields

export function useBilingualSearch<T>(
  items: T[],
  searchFields: Array<keyof T & string>,
  zhFields?: Array<keyof T & string>
) {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = useMemo(() => {
    if (!searchTerm.trim()) return items;
    const term = searchTerm.toLowerCase().trim();
    return items.filter(item => {
      // Search English fields
      for (const field of searchFields) {
        const val = String(item[field] || '').toLowerCase();
        if (val.includes(term)) return true;
      }
      // Search Chinese fields
      if (zhFields) {
        for (const field of zhFields) {
          const val = String(item[field] || '').toLowerCase();
          if (val.includes(term)) return true;
        }
      }
      return false;
    });
  }, [items, searchTerm, searchFields, zhFields]);

  return { filtered, searchTerm, setSearchTerm };
}

// ---- Cascading Dropdown State ----
// For Plant: Type → Brand → Model

export function useCascadingSelect<T, K extends keyof T & string>(
  items: T[],
  groupKey: K,
  childKey: K
) {
  const [selectedParent, setSelectedParent] = useState('');
  const [selectedChild, setSelectedChild] = useState('');

  // Unique parent values
  const parentOptions = useMemo(() => {
    const seen = new Set<string>();
    return items
      .filter(item => {
        const val = String(item[groupKey] || '');
        if (seen.has(val)) return false;
        seen.add(val);
        return true;
      })
      .map(item => String(item[groupKey] || ''));
  }, [items, groupKey]);

  // Children filtered by selected parent
  const childOptions = useMemo(() => {
    if (!selectedParent) return [];
    const seen = new Set<string>();
    return items
      .filter(item => String(item[groupKey] || '') === selectedParent)
      .filter(item => {
        const val = String(item[childKey] || '');
        if (seen.has(val)) return false;
        seen.add(val);
        return true;
      })
      .map(item => String(item[childKey] || ''));
  }, [items, groupKey, childKey, selectedParent]);

  // Reset child when parent changes
  const handleParentChange = (val: string) => {
    setSelectedParent(val);
    setSelectedChild('');
  };

  return {
    parentOptions,
    childOptions,
    selectedParent,
    selectedChild,
    setSelectedParent: handleParentChange,
    setSelectedChild,
  };
}

// ---- Auto-Suggest Hook ----
// For Work Front: pulls from IndexedDB history

export function useAutoSuggest(allValues: string[]) {
  const [input, setInput] = useState('');
  
  const suggestions = useMemo(() => {
    if (!input.trim()) return [];
    const term = input.toLowerCase().trim();
    return allValues
      .filter(v => v.toLowerCase().includes(term))
      .slice(0, 10); // max 10 suggestions
  }, [input, allValues]);

  return { input, setInput, suggestions };
}