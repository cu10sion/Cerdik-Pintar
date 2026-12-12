'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Wand2,
  Loader2,
  Award,
  Flame,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import {
  getSubjectsForGrade,
  GRADE_LEVELS,
  isPrimaryGrade,
  isKafaSubject,
  type SubjectId,
  type QuizQuestion,
  type GradeLevel,
} from '@/lib/curriculum';
import { useFirebase } from './FirebaseProvider';
import { recordQuizCompletion } from '@/lib/studentStorage';

interface QuizWorkspaceProps {
  initialSubjectId?: SubjectId;
  initialTopicId?: string;
  onGuestQuizFinish: (
    score: number,
    total: number,
    xpEarned: number,
    meta: { subjectId: SubjectId; subjectName: string; topicTitle: string }
  ) => void;
  onQuizSaved?: () => void;
  onAskTutor?: () => void;
}

export function QuizWorkspace({
  initialSubjectId = 'matematik',
  initialTopicId,
  onGuestQuizFinish,
  onQuizSaved,
  onAskTutor,
}: QuizWorkspaceProps) {
  const { user, profile, setProfile, guestGrade, changeGradeLevel } = useFirebase();
  const activeGrade: GradeLevel = profile?.gradeLevel || guestGrade;
  const activeSubjects = getSubjectsForGrade(activeGrade);

  const initialSubj =
    activeSubjects.find((s) => s.id === initialSubjectId) || activeSubjects[0];
  const initialTop =
    (initialTopicId &&
      initialSubj.topics.find((t) => t.id === initialTopicId)) ||
    initialSubj.topics[0];

  const [subjectId, setSubjectId] = useState<SubjectId>(initialSubj.id);
  const [topicId, setTopicId] = useState<string>(initialTop.id);
  const [questions, setQuestions] = useState<QuizQuestion[]>(
    initialTop.questions
  );
  const [subjectTrack, setSubjectTrack] = useState<'all' | 'teras' | 'kafa'>(
    isKafaSubject(initialSubj.id) ? 'kafa' : 'all'
  );
  const [isAiSet, setIsAiSet] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [autoGenerateNext, setAutoGenerateNext] = useState(true);
  const [pendingQuestions, setPendingQuestions] = useState<QuizQuestion[] | null>(null);
  const [autoCountdown, setAutoCountdown] = useState<number | null>(null);
  const autoGenTokenRef = useRef(0);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [comboStreak, setComboStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [savingResult, setSavingResult] = useState(false);

  const selectedSubject =
    activeSubjects.find((s) => s.id === subjectId) || activeSubjects[0];
  const activeTopic =
    selectedSubject.topics.find((t) => t.id === topicId) ||
    selectedSubject.topics[0];

  useEffect(() => {
    if (!finished || autoCountdown === null || !pendingQuestions) return;
    const timer = window.setTimeout(() => {
      if (autoCountdown <= 1) {
        setQuestions(pendingQuestions);
        setIsAiSet(true);
        setCurrentIndex(0);
        setSelectedOption(null);
        setScore(0);
        setComboStreak(0);
        setFinished(false);
        setEarnedXp(0);
        setPendingQuestions(null);
        setAutoCountdown(null);
      } else {
        setAutoCountdown(autoCountdown - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [finished, autoCountdown, pendingQuestions]);

  const resetAutoState = () => {
    autoGenTokenRef.current += 1;
    setGeneratingAi(false);
    setPendingQuestions(null);
    setAutoCountdown(null);
  };

  const handleSelectGrade = (nextGrade: GradeLevel) => {
    resetAutoState();
    const nextSubjects = getSubjectsForGrade(nextGrade);
    const nextSubj =
      nextSubjects.find((s) => s.id === subjectId) || nextSubjects[0];
    const nextTopic = nextSubj.topics[0];
    setSubjectId(nextSubj.id);
    setTopicId(nextTopic.id);
    setQuestions(nextTopic.questions);
    setIsAiSet(false);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setComboStreak(0);
    setFinished(false);
    setEarnedXp(0);
    setAiError(null);
    void changeGradeLevel(nextGrade);
  };

  const handleSelectSubject = (nextSubjectId: SubjectId) => {
    resetAutoState();
    const nextSubj =
      activeSubjects.find((s) => s.id === nextSubjectId) || activeSubjects[0];
    const nextTopic = nextSubj.topics[0];
    setSubjectId(nextSubj.id);
    setTopicId(nextTopic.id);
    setQuestions(nextTopic.questions);
    setIsAiSet(false);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setComboStreak(0);
    setFinished(false);
    setEarnedXp(0);
    setAiError(null);
  };

  const handleSelectTopic = (nextTopicId: string) => {
    resetAutoState();
    const nextTopic =
      selectedSubject.topics.find((t) => t.id === nextTopicId) ||
      selectedSubject.topics[0];
    setTopicId(nextTopic.id);
    setQuestions(nextTopic.questions);
    setIsAiSet(false);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setComboStreak(0);
    setFinished(false);
    setEarnedXp(0);
    setAiError(null);
  };

  const currentQuestion = questions[currentIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect =
    hasAnswered && selectedOption === currentQuestion?.correctIndex;

  const handleSelectOption = (idx: number) => {
    if (hasAnswered) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
      setComboStreak((prev) => prev + 1);
    } else {
      setComboStreak(0);
    }
  };

  const prefetchNextAiSet = async () => {
    const token = ++autoGenTokenRef.current;
    setGeneratingAi(true);
    setAiError(null);
    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: selectedSubject.name,
          topicTitle: activeTopic.title,
          gradeLevel: activeGrade,
          count: 5,
          excludeQuestions: questions.map((q) => q.question),
        }),
      });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data.questions)) {
        throw new Error(data.error || 'Gagal menjana set soalan AI.');
      }
      if (autoGenTokenRef.current !== token) return;
      setPendingQuestions(data.questions);
      setAutoCountdown(2);
    } catch (err) {
      if (autoGenTokenRef.current !== token) return;
      setAiError(
        err instanceof Error ? err.message : 'Gagal menjana soalan baharu secara automatik.'
      );
    } finally {
      if (autoGenTokenRef.current === token) {
        setGeneratingAi(false);
      }
    }
  };

  const handleNext = async () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }

    setFinished(true);
    const computedXp = score * 20 + 15;
    setEarnedXp(computedXp);

    if (autoGenerateNext) {
      void prefetchNextAiSet();
    }

    if (user && profile) {
      setSavingResult(true);
      try {
        const res = await recordQuizCompletion({
          profile,
          subjectId: selectedSubject.id,
          subjectName: selectedSubject.name,
          topicTitle: isAiSet
            ? `${activeTopic.title} (Set AI)`
            : activeTopic.title,
          gradeLevel: activeGrade,
          score,
          totalQuestions: questions.length,
        });
        setProfile(res.updatedProfile);
        setEarnedXp(res.xpEarned);
        onQuizSaved?.();
      } catch (err) {
        console.error('Gagal menyimpan rekod kuiz:', err);
      } finally {
        setSavingResult(false);
      }
    } else {
      onGuestQuizFinish(score, questions.length, computedXp, {
        subjectId: selectedSubject.id,
        subjectName: selectedSubject.name,
        topicTitle: isAiSet
          ? `${activeTopic.title} (Set AI)`
          : activeTopic.title,
      });
    }
  };

  const handleRestart = () => {
    resetAutoState();
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setComboStreak(0);
    setFinished(false);
    setEarnedXp(0);
  };

  const handleStartPendingNow = () => {
    if (!pendingQuestions) return;
    setQuestions(pendingQuestions);
    setIsAiSet(true);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setComboStreak(0);
    setFinished(false);
    setEarnedXp(0);
    resetAutoState();
  };

  const handleGenerateAiQuiz = async () => {
    const token = ++autoGenTokenRef.current;
    setPendingQuestions(null);
    setAutoCountdown(null);
    setGeneratingAi(true);
    setAiError(null);
    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: selectedSubject.name,
          topicTitle: activeTopic.title,
          gradeLevel: activeGrade,
          count: 5,
          excludeQuestions: questions.map((q) => q.question),
        }),
      });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data.questions)) {
        throw new Error(data.error || 'Gagal menjana set soalan AI.');
      }
      if (autoGenTokenRef.current !== token) return;
      setQuestions(data.questions);
      setIsAiSet(true);
      setCurrentIndex(0);
      setSelectedOption(null);
      setScore(0);
      setComboStreak(0);
      setFinished(false);
      setEarnedXp(0);
    } catch (err) {
      if (autoGenTokenRef.current !== token) return;
      setAiError(
        err instanceof Error ? err.message : 'Gagal menjana soalan baharu.'
      );
    } finally {
      if (autoGenTokenRef.current === token) {
        setGeneratingAi(false);
      }
    }
  };

  const optionLetters = ['A', 'B', 'C', 'D'];

  return (
    <section aria-labelledby="quiz-heading" className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-xs font-medium text-slate-500">
                Latihan Adaptif · {selectedSubject.code}
              </p>
              <label htmlFor="quiz-grade-select" className="sr-only">
                Pilih Tahap Kuiz
              </label>
              <select
                id="quiz-grade-select"
                value={activeGrade}
                onChange={(e) => handleSelectGrade(e.target.value as GradeLevel)}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-[#0284C7] cursor-pointer"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <h2 id="quiz-heading" className="text-2xl font-semibold text-slate-900">
              Kuiz Pintar Mengikut Topik
            </h2>
          </div>

          {isPrimaryGrade(activeGrade) && (
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
              <button
                type="button"
                onClick={() => setSubjectTrack('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  subjectTrack === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua Subjek
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubjectTrack('teras');
                  if (isKafaSubject(subjectId)) {
                    const firstTeras = activeSubjects.find((s) => !isKafaSubject(s.id));
                    if (firstTeras) handleSelectSubject(firstTeras.id);
                  }
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  subjectTrack === 'teras'
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Teras KSSR
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubjectTrack('kafa');
                  if (!isKafaSubject(subjectId)) {
                    const firstKafa = activeSubjects.find((s) => isKafaSubject(s.id));
                    if (firstKafa) handleSelectSubject(firstKafa.id);
                  }
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  subjectTrack === 'kafa'
                    ? 'bg-[#047857] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                KAFA · UPKK
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl">
          {(isPrimaryGrade(activeGrade) && subjectTrack !== 'all'
            ? activeSubjects.filter((s) =>
                subjectTrack === 'kafa' ? isKafaSubject(s.id) : !isKafaSubject(s.id)
              )
            : activeSubjects
          ).map((subj) => {
            const isSelected = subjectId === subj.id;
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => handleSelectSubject(subj.id)}
                style={
                  isSelected
                    ? { backgroundColor: subj.accentColor, color: '#FFFFFF' }
                    : undefined
                }
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {subj.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Topik:</span>
          {selectedSubject.topics.map((topic) => {
            const active = topicId === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => handleSelectTopic(topic.id)}
                style={
                  active
                    ? {
                        borderColor: selectedSubject.accentColor,
                        backgroundColor: selectedSubject.surfaceTint,
                        color: selectedSubject.accentColor,
                      }
                    : undefined
                }
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? ''
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {topic.title}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={autoGenerateNext}
            onClick={() => {
              const next = !autoGenerateNext;
              setAutoGenerateNext(next);
              if (!next) resetAutoState();
            }}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer min-h-[42px] ${
              autoGenerateNext
                ? 'border-emerald-200 bg-emerald-50 text-[#059669]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Auto-Jana Selepas Selesai: {autoGenerateNext ? 'Aktif' : 'Mati'}</span>
          </button>

          <button
            type="button"
            onClick={handleGenerateAiQuiz}
            disabled={generatingAi}
            style={{ backgroundColor: selectedSubject.accentColor }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl text-white hover:opacity-90 disabled:opacity-60 transition-opacity whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
          >
            {generatingAi ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Menjana Soalan AI...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" aria-hidden="true" />
                <span>Jana 5 Soalan Baharu (AI)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {aiError && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
          <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{aiError}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden max-w-3xl mx-auto">
        <div
          className="h-1.5 w-full"
          style={{ backgroundColor: selectedSubject.accentColor }}
        />

        <div className="p-6 sm:p-8">
          {!finished && currentQuestion ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentQuestion.id}-${currentIndex}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {currentQuestion.conceptTag}
                      <span aria-hidden="true"> · </span>
                      {isAiSet
                        ? 'Set Dijana AI'
                        : isKafaSubject(selectedSubject.id)
                        ? 'Set KAFA · UPKK'
                        : isPrimaryGrade(activeGrade)
                        ? 'Set Teras KSSR'
                        : 'Set Teras KSSM'}
                    </span>

                    <div className="flex items-center gap-4">
                      {comboStreak >= 2 && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#D97706] tabular-nums">
                          <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{comboStreak} Betul Berturut-turut</span>
                        </span>
                      )}
                      <span className="font-mono font-semibold text-slate-700 tabular-nums">
                        Soalan {currentIndex + 1} / {questions.length}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${((currentIndex + 1) / questions.length) * 100}%`,
                        backgroundColor: selectedSubject.accentColor,
                      }}
                    />
                  </div>
                </div>

                <h3 className="text-lg sm:text-xl font-semibold text-slate-900 leading-snug">
                  {currentQuestion.question}
                </h3>

                <div className="space-y-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const isThisSelected = selectedOption === idx;
                    const isThisCorrect = idx === currentQuestion.correctIndex;

                    let stateStyle =
                      'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-800';
                    if (hasAnswered) {
                      if (isThisCorrect) {
                        stateStyle =
                          'border-[#059669] bg-emerald-50 text-slate-900';
                      } else if (isThisSelected && !isThisCorrect) {
                        stateStyle =
                          'border-[#DC2626] bg-red-50 text-slate-900';
                      } else {
                        stateStyle =
                          'border-slate-200 bg-slate-50/60 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={hasAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors duration-150 flex items-center justify-between gap-4 min-h-[54px] ${
                          hasAnswered ? 'cursor-default' : 'cursor-pointer'
                        } ${stateStyle}`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`w-8 h-8 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 ${
                              hasAnswered && isThisCorrect
                                ? 'bg-[#059669] text-white'
                                : hasAnswered && isThisSelected && !isThisCorrect
                                ? 'bg-[#DC2626] text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {optionLetters[idx]}
                          </span>
                          <span className="text-sm sm:text-base font-medium leading-snug">
                            {opt}
                          </span>
                        </div>

                        {hasAnswered && isThisCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] shrink-0">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>Betul</span>
                          </span>
                        )}
                        {hasAnswered && isThisSelected && !isThisCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] shrink-0">
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                            <span>Kurang Tepat</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {hasAnswered && (
                  <div className="pt-4 border-t border-slate-200 space-y-4">
                    <div
                      className={`rounded-xl border p-4 space-y-1.5 ${
                        isCorrect
                          ? 'bg-emerald-50/60 border-emerald-200'
                          : 'bg-amber-50/60 border-amber-200'
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-900">
                        {isCorrect
                          ? 'Syabas! Jawapan anda tepat.'
                          : 'Penerangan Jawapan Tepat:'}
                      </p>
                      <p className="text-sm text-slate-800 leading-relaxed">
                        {currentQuestion.explanation}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {onAskTutor ? (
                        <button
                          type="button"
                          onClick={onAskTutor}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                        >
                          <MessageSquareText className="w-4 h-4" aria-hidden="true" />
                          <span>Masih keliru? Tanya Cikgu AI</span>
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={handleNext}
                        style={{ backgroundColor: selectedSubject.accentColor }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer min-h-[44px]"
                      >
                        <span>
                          {currentIndex + 1 < questions.length
                            ? 'Soalan Seterusnya'
                            : 'Lihat Keputusan'}
                        </span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="py-4 text-center space-y-6">
              <div
                style={{
                  backgroundColor: selectedSubject.surfaceTint,
                  color: selectedSubject.accentColor,
                }}
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto"
              >
                <Award className="w-7 h-7" aria-hidden="true" />
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500">
                  {selectedSubject.name} · {activeTopic.title}
                </p>
                <h3 className="text-2xl font-bold text-slate-900">
                  Tahniah! Sesi Kuiz Selesai
                </h3>
              </div>

              <div className="grid grid-cols-3 border border-slate-200 rounded-2xl divide-x divide-slate-200 max-w-md mx-auto bg-slate-50/50">
                <div className="p-4">
                  <p className="text-xs text-slate-500">Skor</p>
                  <p className="text-xl font-mono font-bold text-slate-900 tabular-nums mt-1">
                    {score}/{questions.length}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-500">Ketepatan</p>
                  <p className="text-xl font-mono font-bold text-[#059669] tabular-nums mt-1">
                    {Math.round((score / Math.max(1, questions.length)) * 100)}%
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-500">Ganjaran</p>
                  <p className="text-xl font-mono font-bold text-[#0284C7] tabular-nums mt-1">
                    +{earnedXp} XP
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600">
                {savingResult
                  ? 'Menyimpan rekod ke profil pembelajaran dan laporan ibu bapa...'
                  : user
                  ? 'Rekod kuiz telah dikemas kini dalam Laporan Ibu Bapa dan profil anda.'
                  : 'Log masuk Google untuk menyimpan XP dan sejarah laporan ibu bapa merentas peranti.'}
              </p>

              {autoGenerateNext && generatingAi && (
                <div className="max-w-md mx-auto rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-[#0369A1] flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    <span>Sedang menjana 5 soalan baharu secara automatik...</span>
                  </span>
                  <button
                    type="button"
                    onClick={resetAutoState}
                    className="text-slate-600 hover:text-slate-900 font-semibold underline shrink-0 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )}

              {autoCountdown !== null && pendingQuestions && (
                <div className="max-w-md mx-auto rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#059669]">
                    <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      5 soalan baharu sedia! Bermula dalam{' '}
                      <span className="font-mono tabular-nums">{autoCountdown}s</span>...
                    </span>
                  </span>
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={resetAutoState}
                      className="text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
                    >
                      Kekal di sini
                    </button>
                    <button
                      type="button"
                      onClick={handleStartPendingNow}
                      className="px-3 py-1.5 rounded-lg bg-[#059669] text-white font-semibold hover:bg-emerald-700 cursor-pointer"
                    >
                      Mula Sekarang →
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer min-h-[44px]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Ulang Set Ini</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateAiQuiz}
                  disabled={generatingAi}
                  style={{ backgroundColor: selectedSubject.accentColor }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer min-h-[44px]"
                >
                  <Wand2 className="w-4 h-4" aria-hidden="true" />
                  <span>Cuba Set Baharu AI</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
