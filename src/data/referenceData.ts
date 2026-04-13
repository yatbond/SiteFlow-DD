import { useState, useEffect } from 'react';
import { db as localDb, setLastSyncTime, getLastSyncTime } from '../db/dexie';
import type { Trade, PlantCatalog, LaborRole, Constraint, WeatherOption, Site } from '../types';

// Check if Firebase is actually configured
function isFirebaseConfigured(): boolean {
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  return !!projectId && projectId !== 'your-project-id';
}

// Generic hook pattern: Local DB (seed data) first → Firestore realtime overlay
// Only overwrites local data when Firestore actually returns items
function useFirestoreCollection<T>(
  firestorePath: string,
  localTable: string,
  transform?: (doc: any) => T
) {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadLocal = async () => {
      try {
        const localData = await (localDb as any)[localTable].toArray();
        if (!cancelled && localData.length > 0) {
          setData(localData);
          setIsLoading(false);
        }
      } catch (e) {
        console.warn(`Failed to load ${localTable} from IndexedDB`, e);
      }
    };
    loadLocal();

    // Only subscribe to Firestore if configured
    if (!isFirebaseConfigured()) {
      // No Firebase — stop loading, rely on local data
      setIsLoading(false);
      return;
    }

    let unsub: (() => void) | undefined;
    (async () => {
      try {
        const { collection, onSnapshot, query, where } = await import('firebase/firestore');
        const { getApp } = await import('firebase/app');
        const { getFirestore } = await import('firebase/firestore');
        const fsDb = getFirestore(getApp());

        const q = query(collection(fsDb, firestorePath), where('active', '==', true));
        unsub = onSnapshot(q, async (snapshot) => {
          if (cancelled) return;
          // Only use Firestore data if we actually got documents back
          if (snapshot.size > 0) {
            const items: T[] = [];
            for (const doc of snapshot.docs) {
              const item = transform ? transform(doc.data()) : { id: doc.id, ...doc.data() } as T;
              items.push(item);
            }
            setData(items);
            setIsLoading(false);

            // Cache to IndexedDB (overwrite only when Firestore gave us data)
            try {
              await (localDb as any)[localTable].clear();
              await (localDb as any)[localTable].bulkPut(items);
              await setLastSyncTime(firestorePath, new Date().toISOString());
            } catch (e) {
              console.warn(`Failed to cache ${localTable}`, e);
            }
          } else {
            // Firestore returned empty — keep whatever local data we have
            setIsLoading(false);
          }
        }, (error) => {
          console.warn(`Firestore error on ${firestorePath} (using local data):`, error.message);
          if (!cancelled) setIsLoading(false);
        });
      } catch (e) {
        console.warn(`Firebase not available for ${firestorePath}:`, e);
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [firestorePath, localTable]);

  return { data, isLoading };
}

// ---- Specific Hooks ----

export function useTrades() {
  const { data, isLoading } = useFirestoreCollection<Trade>('trades', 'trades');
  const sorted = [...data].sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
  return { trades: sorted, isLoading };
}

export function usePlantCatalog() {
  const { data, isLoading } = useFirestoreCollection<PlantCatalog>('plantCatalog', 'plantCatalog');
  return { plantCatalog: data, isLoading };
}

export function useLaborRoles() {
  const { data, isLoading } = useFirestoreCollection<LaborRole>('laborRoles', 'laborRoles');
  return { laborRoles: data, isLoading };
}

export function useConstraints() {
  const { data, isLoading } = useFirestoreCollection<Constraint>('constraints', 'constraints');
  const byCategory = data.reduce((acc, c) => {
    if (!acc[c.category]) acc[c.category] = [];
    acc[c.category].push(c);
    return acc;
  }, {} as Record<string, Constraint[]>);
  return { constraints: data, constraintsByCategory: byCategory, isLoading };
}

export function useWeatherOptions() {
  const { data, isLoading } = useFirestoreCollection<WeatherOption>('weatherOptions', 'weatherOptions');
  const sorted = [...data].sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
  return { weatherOptions: sorted, isLoading };
}

export function useSites() {
  const { data, isLoading } = useFirestoreCollection<Site>('sites', 'sites');
  return { sites: data.filter(s => s.active), isLoading };
}