import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  fbSignOut, 
  onAuthStateChanged,
  db, 
  User 
} from '../firebase';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  signInWithGoogle: (customDisplayName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  setAppPin: (pin: string | null) => Promise<void>;
  isPinLocked: boolean;
  unlockWithPin: (pin: string) => boolean;
  lockApp: () => void;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  
  // Theme state (Pure Light mode)
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Local Security PIN state
  const [isPinLocked, setIsPinLocked] = useState<boolean>(false);

  // Apply light theme to DOM
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('arthik_theme', 'light');
  }, []);

  const toggleTheme = () => {
    // Keep consistent pure light mode
    document.documentElement.classList.remove('dark');
    document.documentElement.setAttribute('data-theme', 'light');
  };

  // Sync user profile with Firestore
  const syncUserProfile = async (firebaseUser: User, customName?: string) => {
    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userRef);
      
      const storedPin = localStorage.getItem(`arthik_pin_${firebaseUser.uid}`);
      if (storedPin) {
        setIsPinLocked(true);
      }

      if (userDoc.exists()) {
        const data = userDoc.data() as UserProfile;
        setUserProfile(data);
      } else {
        const newProfile: UserProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: customName || firebaseUser.displayName || 'Finance Explorer',
          photoURL: firebaseUser.photoURL || null,
          theme,
          createdAt: new Date().toISOString(),
        };
        await setDoc(userRef, newProfile);
        setUserProfile(newProfile);
      }
    } catch (err: any) {
      console.warn('Firestore profile sync note:', err?.message);
      // Fallback local profile
      setUserProfile({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: customName || firebaseUser.displayName || 'Finance Explorer',
        photoURL: firebaseUser.photoURL || null,
        theme,
      });
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      // Restrict dashboard access strictly to authenticated Google users (reject anonymous accounts)
      if (currentUser && !currentUser.isAnonymous) {
        setUser(currentUser);
        await syncUserProfile(currentUser);
      } else {
        if (currentUser?.isAnonymous) {
          try {
            await fbSignOut(auth);
          } catch {
            // ignore
          }
        }
        setUser(null);
        setUserProfile(null);
        setIsPinLocked(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (customDisplayName?: string) => {
    try {
      setAuthError(null);
      setLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user && !result.user.isAnonymous) {
        await syncUserProfile(result.user, customDisplayName);
      }
    } catch (error: any) {
      console.error('Google Sign-In Error:', error);
      if (error?.code === 'auth/popup-blocked' || error?.code === 'auth/popup-closed-by-user' || error?.code === 'auth/cancelled-popup-request') {
        setAuthError('Google sign-in popup was closed or interrupted. Please try again.');
      } else {
        setAuthError(error?.message || 'Failed to authenticate with Google.');
      }
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await fbSignOut(auth);
    } catch (error: any) {
      console.error('Sign out error:', error);
    } finally {
      setUser(null);
      setUserProfile(null);
      setIsPinLocked(false);
    }
  };

  const updateDisplayName = async (name: string) => {
    if (!user) return;
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { displayName: name });
      setUserProfile(prev => prev ? { ...prev, displayName: name } : null);
    } catch {
      setUserProfile(prev => prev ? { ...prev, displayName: name } : null);
    }
  };

  const setAppPin = async (pin: string | null) => {
    if (!user) return;
    if (pin) {
      localStorage.setItem(`arthik_pin_${user.uid}`, pin);
    } else {
      localStorage.removeItem(`arthik_pin_${user.uid}`);
      setIsPinLocked(false);
    }
    setUserProfile(prev => prev ? { ...prev, appPin: pin } : null);
  };

  const unlockWithPin = (enteredPin: string): boolean => {
    if (!user) return true;
    const storedPin = localStorage.getItem(`arthik_pin_${user.uid}`);
    if (!storedPin || storedPin === enteredPin) {
      setIsPinLocked(false);
      return true;
    }
    return false;
  };

  const lockApp = () => {
    if (user && localStorage.getItem(`arthik_pin_${user.uid}`)) {
      setIsPinLocked(true);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        theme,
        toggleTheme,
        signInWithGoogle,
        signOut,
        updateDisplayName,
        setAppPin,
        isPinLocked,
        unlockWithPin,
        lockApp,
        authError,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
