import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../../shared/i18n';
import { useAuth } from '../../auth/context';
import { db as localDb, saveDraft, loadDraft, clearDraft } from '../../db/dexie';
import { StepIndicator } from './StepIndicator';
import { Step1SiteTrade } from './Step1SiteTrade';
import { Step2WorkFront } from './Step2WorkFront';
import { Step3Resources } from './Step3Resources';
import { Step4Progress } from './Step4Progress';
import { FinalReview } from './FinalReview';
import type { ReportDraft, Report } from '../../types';
import { v4 as uuidv4 } from 'uuid';

const STEPS_EN = [
  { key: 'site', label: 'Site & Trade', labelZh: '工地及工種' },
  { key: 'workfront', label: 'Work Front', labelZh: '工作面' },
  { key: 'resources', label: 'Resources', labelZh: '資源' },
  { key: 'progress', label: 'Progress', labelZh: '進度' },
];

// Lazy Firebase — only import if env vars are actually configured
let _firestoreDb: any = null;
async function getFirestore() {
  if (_firestoreDb) return _firestoreDb;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  if (!projectId || projectId === 'your-project-id') return null; // not configured
  try {
    const { getFirestore: gFS } = await import('firebase/firestore');
    const { getApp } = await import('firebase/app');
    _firestoreDb = gFS(getApp());
    return _firestoreDb;
  } catch {
    return null;
  }
}

export function ReportWizard() {
  const { lang } = useI18n();
  const { appUser } = useAuth();
  const navigate = useNavigate();
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout>>();

  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [isReview, setIsReview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const STEPS = STEPS_EN;

  const defaultDraft: Partial<ReportDraft> = {
    date: new Date().toISOString().split('T')[0],
    shift: 'day',
    workSource: 'direct',
    labour: [],
    plants: [],
    constraints: [],
    weather: [],
    photoUrls: [],
  };

  const [draft, setDraft] = useState<Partial<ReportDraft>>(defaultDraft);

  useEffect(() => {
    loadDraft().then(saved => {
      if (saved) setDraft(prev => ({ ...defaultDraft, ...saved }));
    });
  }, []);

  const persistDraft = useCallback((d: Partial<ReportDraft>) => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => saveDraft(d), 1000);
  }, []);

  const updateDraft = useCallback((updates: Partial<ReportDraft>) => {
    setDraft(prev => {
      const next = { ...prev, ...updates };
      persistDraft(next);
      return next;
    });
  }, [persistDraft]);

  const goNext = () => {
    setCompletedSteps(prev => new Set([...prev, currentStep]));
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setIsReview(true);
    }
  };

  const goBack = () => {
    if (isReview) {
      setIsReview(false);
    } else if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  // ---- Submit: Dexie first (always works), Firestore in background (optional) ----
  const handleSubmit = async () => {
    if (!appUser) return;
    setIsSubmitting(true);

    try {
      const reportId = uuidv4();
      const report: Report = {
        id: reportId,
        foremanId: appUser.uid || '',
        siteId: draft.siteId || '',
        tradeId: draft.tradeId || '',
        date: draft.date || new Date().toISOString().split('T')[0],
        shift: draft.shift || 'day',
        workSource: draft.workSource || 'direct',
        workFront: draft.workFront || '',
        location: draft.location || '',
        labour: draft.labour || [],
        plants: draft.plants || [],
        quantityDone: draft.quantityDone || 0,
        unit: draft.unit || '',
        constraints: draft.constraints || [],
        weather: draft.weather || [],
        photoUrls: draft.photoUrls || [],
        remarks: draft.remarks || '',
        status: 'submitted',
        submittedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDuplicate: false,
        duplicateGroup: null,
        auditTrail: [{
          action: 'submit',
          by: appUser.uid || '',
          at: new Date().toISOString(),
          details: 'Initial submission',
        }],
      };

      // 1) Save to local Dexie — ALWAYS works, this is the primary store
      await localDb.reports.put(report);

      // 2) Try Firestore in background (non-blocking, non-fatal)
      const fsDb = await getFirestore();
      if (fsDb) {
        try {
          const { collection, addDoc } = await import('firebase/firestore');
          await addDoc(collection(fsDb, 'reports'), { ...report, id: undefined });
        } catch (e: any) {
          console.warn('Firestore write failed, queuing locally:', e?.message);
          await localDb.syncQueue.put({
            id: uuidv4(),
            collection: 'reports',
            operation: 'add',
            data: report,
            createdAt: new Date().toISOString(),
            retries: 0,
          });
        }
      } else {
        // No Firebase configured — queue for future sync
        await localDb.syncQueue.put({
          id: uuidv4(),
          collection: 'reports',
          operation: 'add',
          data: report,
          createdAt: new Date().toISOString(),
          retries: 0,
        });
      }

      // 3) Clear draft and navigate — ALWAYS reaches here
      await clearDraft();
      navigate('/input/confirm');
    } catch (err) {
      console.error('Submit failed (local save error — should not happen)', err);
      alert('Submit failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isReview) {
    return (
      <div className="max-w-lg mx-auto">
        <FinalReview
          draft={draft}
          onBack={goBack}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <StepIndicator
        steps={STEPS}
        currentStep={currentStep}
        completedSteps={completedSteps}
      />

      {currentStep === 0 && (
        <Step1SiteTrade draft={draft} onUpdate={updateDraft} onNext={goNext} />
      )}
      {currentStep === 1 && (
        <Step2WorkFront draft={draft} onUpdate={updateDraft} onBack={goBack} onNext={goNext} />
      )}
      {currentStep === 2 && (
        <Step3Resources draft={draft} onUpdate={updateDraft} onBack={goBack} onNext={goNext} />
      )}
      {currentStep === 3 && (
        <Step4Progress draft={draft} onUpdate={updateDraft} onBack={goBack} onNext={goNext} />
      )}
    </div>
  );
}