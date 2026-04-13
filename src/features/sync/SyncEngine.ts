import { useState, useEffect, useCallback } from 'react';
import { collection, addDoc, doc, updateDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { db as localDb } from '../../db/dexie';
import { useAuth } from '../../auth/context';
import { useI18n } from '../../shared/i18n';
import { SyncIndicator } from '../../shared/components/UI';
import type { SyncQueueItem } from '../../types';

// ---- Online Status Hook ----
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  return isOnline;
}

// ---- Sync Engine ----
export function useSyncEngine() {
  const { appUser } = useAuth();
  const isOnline = useOnlineStatus();
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  // Count pending items
  const refreshPendingCount = useCallback(async () => {
    try {
      const count = await localDb.syncQueue.count();
      setPendingCount(count);
    } catch (e) {
      console.warn('Failed to count sync queue', e);
    }
  }, []);

  useEffect(() => { refreshPendingCount(); }, [refreshPendingCount]);

  // Process sync queue
  const processQueue = useCallback(async () => {
    if (!isOnline || isSyncing) return;
    setIsSyncing(true);

    try {
      const items = await localDb.syncQueue.toArray();
      for (const item of items) {
        try {
          if (item.operation === 'add') {
            await addDoc(collection(db, item.collection), item.data);
          } else if (item.operation === 'update') {
            await updateDoc(doc(db, item.collection, item.docId), item.data);
          }
          // Remove from queue on success
          await localDb.syncQueue.delete(item.id);
        } catch (e) {
          // Increment retry count
          await localDb.syncQueue.update(item.id, {
            retries: (item.retries || 0) + 1,
            lastError: String(e),
          });
          // Give up after 10 retries
          if ((item.retries || 0) >= 10) {
            await localDb.syncQueue.delete(item.id);
          }
        }
      }
    } catch (e) {
      console.error('Sync queue processing failed', e);
    } finally {
      setIsSyncing(false);
      refreshPendingCount();
    }
  }, [isOnline, isSyncing]);

  // Auto-process when coming back online
  useEffect(() => {
    if (isOnline && pendingCount > 0) {
      processQueue();
    }
  }, [isOnline, pendingCount, processQueue]);

  // Register for background sync
  useEffect(() => {
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      navigator.serviceWorker.ready.then(reg => {
        reg.sync.register('siteflow-sync').catch(() => {
          // Fallback: try immediately
          processQueue();
        });
      });
    }
  }, [processQueue]);

  const syncStatus = !isOnline ? 'pending' as const : isSyncing ? 'syncing' as const : pendingCount > 0 ? 'pending' as const : 'synced' as const;

  return {
    syncStatus,
    pendingCount,
    isOnline,
    isSyncing,
    processQueue,
  };
}