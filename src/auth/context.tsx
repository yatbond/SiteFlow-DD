import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut as fbSignOut, type User as FbUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import type { User, UserRole } from '../types';

interface AuthContextType {
  fbUser: FbUser | null;
  appUser: User | null;
  role: UserRole | null;
  isLoading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginWithPin: (phone: string, pin: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const ALLOWED_DOMAINS = ['chunwo.com', 'asiaalliedgroup.com'];
const MAX_PIN_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 30;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [fbUser, setFbUser] = useState<FbUser | null>(null);
  const [appUser, setAppUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Listen for Firebase Auth state changes
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setAppUser({ uid: user.uid, ...userDoc.data() } as User);
          }
        } catch (e) {
          console.warn('Failed to load user profile', e);
        }
      } else {
        setAppUser(null);
      }
      setIsLoading(false);
    });
    return unsub;
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const domain = email.split('@')[1]?.toLowerCase();
    if (!ALLOWED_DOMAINS.includes(domain || '')) {
      throw new Error('auth/domain-error');
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const userDoc = await getDoc(doc(db, 'users', cred.user.uid));
    if (userDoc.exists()) {
      setAppUser({ uid: cred.user.uid, ...userDoc.data() } as User);
    }
  }, []);

  const loginWithPin = useCallback(async (phone: string, pin: string) => {
    // PIN auth: look up user by phone in Firestore
    const { collection, query, where, getDocs } = await import('firebase/firestore');

    const q = query(collection(db, 'users'), where('phone', '==', phone), where('isActive', '==', true));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      throw new Error('auth/user-not-found');
    }

    const userDoc = snapshot.docs[0];
    const userData = userDoc.data() as User;

    // Check lockout
    if (userData.lockedUntil) {
      const lockTime = new Date(userData.lockedUntil).getTime();
      if (Date.now() < lockTime) {
        const remaining = Math.ceil((lockTime - Date.now()) / 60000);
        throw new Error(`auth/locked-out:${remaining}`);
      }
    }

    // Verify PIN (TODO: use hashed comparison via Cloud Function in production)
    if (userData.pinHash !== pin) {
      // Increment failed attempts
      const attempts = (userData.failedAttempts || 0) + 1;
      const updateData: Partial<User> = { failedAttempts: attempts };

      if (attempts >= MAX_PIN_ATTEMPTS) {
        const lockUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60000).toISOString();
        updateData.lockedUntil = lockUntil;
        updateData.failedAttempts = 0;
      }

      const { updateDoc } = await import('firebase/firestore');
      await updateDoc(doc(db, 'users', userDoc.id), updateData);

      throw new Error('auth/wrong-pin');
    }

    // Reset failed attempts on success
    const { updateDoc } = await import('firebase/firestore');
    await updateDoc(doc(db, 'users', userDoc.id), { failedAttempts: 0, lockedUntil: null });

    // Set user in context
    setAppUser({ ...userData, uid: userDoc.id });

    // Store session locally
    localStorage.setItem('siteflow_pin_user', userDoc.id);
  }, []);

  const logout = useCallback(async () => {
    await fbSignOut(auth);
    setAppUser(null);
    localStorage.removeItem('siteflow_pin_user');
  }, []);

  const role = appUser?.role || null;

  return (
    <AuthContext.Provider value={{ fbUser, appUser, role, isLoading, loginWithEmail, loginWithPin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}