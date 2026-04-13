import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { hydrateSeedData } from './data/seedHydration';

// Boot sequence: seed data first, then render app
async function boot() {
  // Hydrate seed data (populates Dexie if empty) — MUST complete before React renders
  // so that useTrades/usePlantCatalog/etc find data in IndexedDB
  await hydrateSeedData();

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

// Register Service Worker for PWA (non-blocking)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      console.log('[SiteFlow] SW registered:', reg.scope);
    }).catch((err) => {
      console.warn('[SiteFlow] SW registration failed:', err);
    });
  });
}

boot();