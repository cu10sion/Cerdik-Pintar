'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, signInWithGoogle, logOut } from '@/lib/firebase';
import {
  ensureStudentProfile,
  updateStudentGradeLevel,
  type StudentProfile,
} from '@/lib/studentStorage';
import type { GradeLevel } from '@/lib/curriculum';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  profile: StudentProfile | null;
  loadingProfile: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile | null>>;
  changeGradeLevel: (grade: GradeLevel) => Promise<void>;
  guestGrade: GradeLevel;
  setGuestGrade: (grade: GradeLevel) => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase mesti digunakan di dalam FirebaseProvider');
  }
  return ctx;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Ralat tidak dijangka berlaku.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center">
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              Terdapat Gangguan Sambungan
            </h2>
            <p className="text-sm text-slate-600 mb-5">
              Aplikasi mengalami ralat semasa memproses data pembelajaran anda. Sila muat semula halaman.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#0284C7] text-white text-sm font-medium rounded-lg hover:bg-[#0369A1] transition-colors"
            >
              Muat Semula
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [guestGrade, setGuestGrade] = useState<GradeLevel>('Tahun 4');

  const guestGradeRef = React.useRef<GradeLevel>(guestGrade);
  useEffect(() => {
    guestGradeRef.current = guestGrade;
  }, [guestGrade]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser && nextUser.emailVerified) {
        setLoadingProfile(true);
        try {
          const loaded = await ensureStudentProfile({
            uid: nextUser.uid,
            displayName: nextUser.displayName || 'Pelajar Cerdik',
            email: nextUser.email || 'pelajar@cerdik.my',
            defaultGrade: guestGradeRef.current,
          });
          setProfile(loaded);
        } catch (err) {
          console.error('Gagal memuatkan profil pelajar:', err);
        } finally {
          setLoadingProfile(false);
        }
      } else {
        setProfile(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const signIn = useCallback(async () => {
    await signInWithGoogle();
  }, []);

  const signOut = useCallback(async () => {
    await logOut();
    setProfile(null);
  }, []);

  const changeGradeLevel = useCallback(
    async (grade: GradeLevel) => {
      setGuestGrade(grade);
      if (user && profile) {
        setProfile((prev) => (prev ? { ...prev, gradeLevel: grade } : prev));
        await updateStudentGradeLevel(user.uid, grade);
      }
    },
    [user, profile]
  );

  return (
    <AppErrorBoundary>
      <FirebaseContext.Provider
        value={{
          user,
          authReady,
          profile,
          loadingProfile,
          signIn,
          signOut,
          setProfile,
          changeGradeLevel,
          guestGrade,
          setGuestGrade,
        }}
      >
        {children}
      </FirebaseContext.Provider>
    </AppErrorBoundary>
  );
}
