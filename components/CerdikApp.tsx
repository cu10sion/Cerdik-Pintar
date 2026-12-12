'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  ClipboardCheck,
  Layers,
  MessageSquareText,
  BarChart3,
} from 'lucide-react';
import { Navbar, type WorkspaceTab } from './Navbar';
import { SubjectOverview } from './SubjectOverview';
import { QuizWorkspace } from './QuizWorkspace';
import { FlashcardDeck } from './FlashcardDeck';
import { ConceptLab } from './ConceptLab';
import { TutorWorkspace } from './TutorWorkspace';
import { ParentReport } from './ParentReport';
import { useFirebase } from './FirebaseProvider';
import {
  fetchQuizAttempts,
  fetchFlashcards,
  fetchTutorMessages,
  type QuizAttemptRecord,
  type FlashcardRecord,
  type TutorMessageRecord,
} from '@/lib/studentStorage';
import type { GradeLevel, SubjectId } from '@/lib/curriculum';

const MOBILE_BOTTOM_TABS: {
  id: WorkspaceTab;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Utama', Icon: Home },
  { id: 'quiz', label: 'Kuiz', Icon: ClipboardCheck },
  { id: 'flashcards', label: 'Kad', Icon: Layers },
  { id: 'tutor', label: 'AI', Icon: MessageSquareText },
  { id: 'parents', label: 'Ibu Bapa', Icon: BarChart3 },
];

export function CerdikApp() {
  const { user, authReady, profile, guestGrade } = useFirebase();
  const activeGrade: GradeLevel = profile?.gradeLevel || guestGrade;

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [quizTarget, setQuizTarget] = useState<{
    subjectId: SubjectId;
    topicId?: string;
  }>({ subjectId: 'matematik' });

  const [quizHistory, setQuizHistory] = useState<QuizAttemptRecord[]>([]);
  const [userCards, setUserCards] = useState<FlashcardRecord[]>([]);
  const [tutorNotes, setTutorNotes] = useState<TutorMessageRecord[]>([]);

  const [guestStats, setGuestStats] = useState({
    xp: 0,
    streakDays: 0,
    quizzesCompleted: 0,
    totalCorrect: 0,
    totalAnswered: 0,
  });
  const [guestHistory, setGuestHistory] = useState<QuizAttemptRecord[]>([]);

  const uid = user?.uid;
  const isVerified = Boolean(user?.emailVerified);

  const loadStudentData = useCallback(async () => {
    if (!authReady || !uid || !isVerified) return;
    try {
      const [attempts, cards, messages] = await Promise.all([
        fetchQuizAttempts(uid),
        fetchFlashcards(uid),
        fetchTutorMessages(uid),
      ]);
      setQuizHistory(attempts);
      setUserCards(cards);
      setTutorNotes(messages);
    } catch (err) {
      console.error('Gagal memuatkan rekod pembelajaran:', err);
    }
  }, [authReady, uid, isVerified]);

  useEffect(() => {
    if (!authReady || !uid || !isVerified) return;
    let cancelled = false;

    Promise.all([
      fetchQuizAttempts(uid),
      fetchFlashcards(uid),
      fetchTutorMessages(uid),
    ])
      .then(([attempts, cards, messages]) => {
        if (cancelled) return;
        setQuizHistory(attempts);
        setUserCards(cards);
        setTutorNotes(messages);
      })
      .catch((err) => {
        console.error('Gagal memuatkan rekod pembelajaran:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, uid, isVerified]);

  const displayedQuizHistory = user ? quizHistory : guestHistory;
  const displayedCards = user ? userCards : [];
  const displayedTutorNotes = user ? tutorNotes : [];

  const handleSelectTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTopicQuiz = (subjectId: SubjectId, topicId: string) => {
    setQuizTarget({ subjectId, topicId });
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGuestQuizFinish = (
    score: number,
    total: number,
    xpEarned: number,
    meta: { subjectId: SubjectId; subjectName: string; topicTitle: string }
  ) => {
    setGuestStats((prev) => ({
      xp: prev.xp + xpEarned,
      streakDays: 1,
      quizzesCompleted: prev.quizzesCompleted + 1,
      totalCorrect: prev.totalCorrect + score,
      totalAnswered: prev.totalAnswered + total,
    }));
    setGuestHistory((prev) => [
      {
        id: `guest-attempt-${Date.now()}`,
        userId: 'guest',
        subjectId: meta.subjectId,
        subjectName: meta.subjectName,
        topicTitle: meta.topicTitle,
        gradeLevel: activeGrade,
        score,
        totalQuestions: total,
        xpEarned,
      },
      ...prev,
    ]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] pb-16 md:pb-0">
      <Navbar activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'overview' && (
              <SubjectOverview
                guestStats={guestStats}
                quizHistory={displayedQuizHistory}
                onStartTopicQuiz={handleStartTopicQuiz}
                onNavigateTab={handleSelectTab}
              />
            )}

            {activeTab === 'quiz' && (
              <QuizWorkspace
                key={`${activeGrade}-${quizTarget.subjectId}-${quizTarget.topicId || 'default'}`}
                initialSubjectId={quizTarget.subjectId}
                initialTopicId={quizTarget.topicId}
                onGuestQuizFinish={handleGuestQuizFinish}
                onQuizSaved={loadStudentData}
                onAskTutor={() => handleSelectTab('tutor')}
              />
            )}

            {activeTab === 'flashcards' && (
              <FlashcardDeck
                userCards={displayedCards}
                onCardsChanged={loadStudentData}
              />
            )}

            {activeTab === 'lab' && <ConceptLab />}

            {activeTab === 'tutor' && (
              <TutorWorkspace
                savedMessages={displayedTutorNotes}
                onDataUpdated={loadStudentData}
              />
            )}

            {activeTab === 'parents' && (
              <ParentReport
                guestStats={guestStats}
                quizHistory={displayedQuizHistory}
                flashcards={displayedCards}
                tutorNotes={displayedTutorNotes}
                onStartTopicQuiz={handleStartTopicQuiz}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-slate-200 bg-white print:hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            Cerdik · Pembelajaran KSSR, KAFA (UPKK) &amp; KSSM Malaysia
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => handleSelectTab('overview')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Utama
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('quiz')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Kuiz Pintar
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('lab')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Makmal Konsep
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('tutor')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Cikgu AI
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('parents')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Laporan Ibu Bapa
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Compact Thumb Navigation (<= 15% mobile height cap) */}
      <nav
        aria-label="Navigasi Pantas Mudah Alih"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white border-t border-slate-200 grid grid-cols-5 print:hidden"
      >
        {MOBILE_BOTTOM_TABS.map(({ id, label, Icon }) => {
          const isActive =
            activeTab === id || (id === 'overview' && activeTab === 'lab');
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectTab(id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                isActive ? 'text-[#0284C7] font-semibold' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
