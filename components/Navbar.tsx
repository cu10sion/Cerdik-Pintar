'use client';

import React, { useState } from 'react';
import { LogIn, LogOut, Menu, X } from 'lucide-react';
import { useFirebase } from './FirebaseProvider';

export type WorkspaceTab =
  | 'overview'
  | 'quiz'
  | 'flashcards'
  | 'lab'
  | 'tutor'
  | 'parents';

interface NavbarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
}

const NAV_ITEMS: { id: WorkspaceTab; label: string }[] = [
  { id: 'overview', label: 'Utama' },
  { id: 'quiz', label: 'Kuiz Pintar' },
  { id: 'flashcards', label: 'Kad Imbas' },
  { id: 'tutor', label: 'Cikgu AI' },
  { id: 'parents', label: 'Ibu Bapa' },
];

export function Navbar({ activeTab, onSelectTab }: NavbarProps) {
  const { user, authReady, signIn, signOut } = useFirebase();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const handleAuthAction = async () => {
    setAuthBusy(true);
    try {
      if (user) {
        await signOut();
      } else {
        await signIn();
      }
    } catch (err) {
      console.error('Auth error:', err);
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 print:hidden">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="text-xl font-bold tracking-tight text-[#0284C7] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          Cerdik
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeTab === item.id ||
              (item.id === 'overview' && activeTab === 'lab');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0284C7] ${
                  isActive
                    ? 'text-[#0284C7] font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#0284C7]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={!authReady || authBusy}
            onClick={handleAuthAction}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0F172A] text-white hover:bg-slate-800 disabled:opacity-60 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            {user ? (
              <>
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Log Keluar</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Log Masuk Google</span>
              </>
            )}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {[...NAV_ITEMS, { id: 'lab' as WorkspaceTab, label: 'Makmal Konsep' }].map(
            (item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EFF6FF] text-[#0284C7] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            }
          )}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              disabled={!authReady || authBusy}
              onClick={async () => {
                await handleAuthAction();
                setMobileOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F172A] text-white text-sm font-semibold cursor-pointer"
            >
              {user ? 'Log Keluar' : 'Log Masuk Google'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
