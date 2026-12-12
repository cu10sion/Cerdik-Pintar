'use client';

import React, { useState } from 'react';
import {
  Printer,
  Wand2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  BookOpen,
  Calendar,
  Award,
  Layers,
  Target,
} from 'lucide-react';
import { getSubjectsForGrade, type GradeLevel, type SubjectId } from '@/lib/curriculum';
import type {
  QuizAttemptRecord,
  FlashcardRecord,
  TutorMessageRecord,
} from '@/lib/studentStorage';
import { useFirebase } from './FirebaseProvider';

interface GuestStats {
  xp: number;
  streakDays: number;
  quizzesCompleted: number;
  totalCorrect: number;
  totalAnswered: number;
}

interface ParentReportProps {
  guestStats: GuestStats;
  quizHistory: QuizAttemptRecord[];
  flashcards: FlashcardRecord[];
  tutorNotes: TutorMessageRecord[];
  onStartTopicQuiz: (subjectId: SubjectId, topicId: string) => void;
}

interface AiParentInsight {
  ringkasanKeseluruhan: string;
  kekuatanUtama: string[];
  fokusSeterusnya: string[];
  tipsIbuBapa: string;
}

export function ParentReport({
  guestStats,
  quizHistory,
  flashcards,
  tutorNotes,
  onStartTopicQuiz,
}: ParentReportProps) {
  const { user, profile, guestGrade, signIn } = useFirebase();
  const [generatingInsight, setGeneratingInsight] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);
  const [insight, setInsight] = useState<AiParentInsight | null>(null);

  const studentName = profile?.displayName || user?.displayName || 'Pelajar Tetamu';
  const activeGrade: GradeLevel = profile?.gradeLevel || guestGrade;
  const activeSubjects = getSubjectsForGrade(activeGrade);

  const stats = profile
    ? {
        xp: profile.xp,
        streakDays: profile.streakDays,
        quizzesCompleted: profile.quizzesCompleted,
        totalCorrect: profile.totalCorrect,
        totalAnswered: profile.totalAnswered,
      }
    : guestStats;

  const overallAccuracy =
    stats.totalAnswered > 0
      ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
      : 0;

  const masteredCardsCount = flashcards.filter((c) => c.mastered).length;

  // Compute per-subject performance breakdown
  const subjectBreakdown = activeSubjects.map((subj) => {
    const attempts = quizHistory.filter((q) => q.subjectId === subj.id);
    const totalScore = attempts.reduce((sum, a) => sum + a.score, 0);
    const totalQs = attempts.reduce((sum, a) => sum + a.totalQuestions, 0);
    const accuracyPct = totalQs > 0 ? Math.round((totalScore / totalQs) * 100) : 0;

    let masteryLabel = 'Belum Dicuba';
    let masteryTone: 'neutral' | 'emerald' | 'amber' | 'rose' = 'neutral';

    if (attempts.length > 0) {
      if (accuracyPct >= 80) {
        masteryLabel = 'Cemerlang';
        masteryTone = 'emerald';
      } else if (accuracyPct >= 60) {
        masteryLabel = 'Baik';
        masteryTone = 'amber';
      } else {
        masteryLabel = 'Perlu Tumpuan';
        masteryTone = 'rose';
      }
    }

    return {
      subject: subj,
      attemptsCount: attempts.length,
      accuracyPct,
      masteryLabel,
      masteryTone,
    };
  });

  const [baseTodayIso] = useState(() => new Date().toISOString().slice(0, 10));

  // Compute 7-day activity summary from quizHistory timestamps
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const baseMs = Date.parse(`${baseTodayIso}T12:00:00Z`);
    const date = new Date(baseMs - (6 - i) * 86400000);
    const iso = date.toISOString().slice(0, 10);
    const dayLabel = date.toLocaleDateString('ms-MY', { weekday: 'short' });
    const count = quizHistory.filter((q) => {
      if (!q.createdAt) {
        return i === 6 && q.userId === 'guest';
      }
      const d = q.createdAt.toDate().toISOString().slice(0, 10);
      return d === iso;
    }).length;
    return { iso, dayLabel, count };
  });

  const maxDailyCount = Math.max(1, ...last7Days.map((d) => d.count));

  const overallBand =
    stats.quizzesCompleted === 0
      ? 'Sedia Bermula'
      : overallAccuracy >= 80
      ? 'Cemerlang'
      : overallAccuracy >= 60
      ? 'Memuaskan'
      : 'Perlu Sokongan';

  const handleGenerateAiInsight = async () => {
    setGeneratingInsight(true);
    setInsightError(null);
    try {
      const res = await fetch('/api/parent-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          gradeLevel: activeGrade,
          xp: stats.xp,
          streakDays: stats.streakDays,
          quizzesCompleted: stats.quizzesCompleted,
          overallAccuracy,
          masteredFlashcards: masteredCardsCount,
          subjectStats: subjectBreakdown.map((b) => ({
            subjectName: b.subject.name,
            attempts: b.attemptsCount,
            accuracyPct: b.accuracyPct,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menjana ulasan ibu bapa.');
      }
      setInsight(data);
    } catch (err) {
      setInsightError(
        err instanceof Error ? err.message : 'Berlaku ralat semasa menjana laporan.'
      );
    } finally {
      setGeneratingInsight(false);
    }
  };

  return (
    <section aria-labelledby="parent-heading" className="space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#EFF6FF] via-[#F0FDF4] to-[#FFFBEB] border border-slate-200 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#0284C7]">
            Portal Pemantauan Ibu Bapa · {activeGrade}
          </p>
          <h2 id="parent-heading" className="text-2xl sm:text-3xl font-bold text-slate-900">
            Laporan Kemajuan Pembelajaran: {studentName}
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            Pantau penguasaan subjek, ketepatan jawapan, dan konsistensi ulang kaji harian anak anda dalam satu paparan yang jelas dan mudah dibaca.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 print:hidden">
          <button
            type="button"
            onClick={handleGenerateAiInsight}
            disabled={generatingInsight}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F46E5] text-white text-xs sm:text-sm font-semibold hover:bg-[#4338CA] disabled:opacity-60 transition-colors cursor-pointer min-h-[44px]"
          >
            {generatingInsight ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Menjana Ulasan...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" aria-hidden="true" />
                <span>Jana Ulasan Ibu Bapa (AI)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer min-h-[44px]"
          >
            <Printer className="w-4 h-4 text-slate-600" aria-hidden="true" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {!user && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
          <p className="text-xs sm:text-sm text-amber-900">
            Anda sedang melihat data sesi sementara. Log masuk akaun Google pelajar untuk menyimpan sejarah laporan merentas hari dan peranti.
          </p>
          <button
            type="button"
            onClick={() => signIn()}
            className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Log Masuk Google
          </button>
        </div>
      )}

      {/* 4 Colorful Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Tahap Keseluruhan</span>
            <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#0284C7] flex items-center justify-center">
              <Target className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{overallBand}</p>
          <p className="text-xs text-slate-600 font-mono tabular-nums">
            Ketepatan: {overallAccuracy}% ({stats.totalCorrect}/{stats.totalAnswered} soalan)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Konsistensi Belajar</span>
            <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#059669] flex items-center justify-center">
              <Calendar className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-[#059669] tabular-nums">
            {stats.streakDays} Hari
          </p>
          <p className="text-xs text-slate-600 font-mono tabular-nums">
            {stats.quizzesCompleted} sesi kuiz diselesaikan
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Pencapaian XP</span>
            <span className="w-8 h-8 rounded-lg bg-[#FFFBEB] text-[#D97706] flex items-center justify-center">
              <Award className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-[#D97706] tabular-nums">
            {stats.xp} XP
          </p>
          <p className="text-xs text-slate-600">
            Ganjaran usaha &amp; ketepatan jawapan
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Nota &amp; Kad Imbas</span>
            <span className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
              <Layers className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-[#4F46E5] tabular-nums">
            {masteredCardsCount} / {flashcards.length}
          </p>
          <p className="text-xs text-slate-600 font-mono tabular-nums">
            Kad dikuasai · {tutorNotes.length} nota Cikgu AI
          </p>
        </div>
      </div>

      {/* AI Parent Advisor Section */}
      {insightError && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{insightError}</span>
        </div>
      )}

      {insight && (
        <div className="bg-white border border-[#4F46E5]/30 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <TrendingUp className="w-5 h-5 text-[#4F46E5]" aria-hidden="true" />
              <span>Ulasan &amp; Pelan Sokongan Akademik untuk Ibu Bapa</span>
            </div>
            <span className="text-xs text-slate-500">Dijana daripada rekod terkini</span>
          </div>

          <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
            {insight.ringkasanKeseluruhan}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-[#ECFDF5]/60 border border-emerald-200 p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#059669] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Kekuatan Anak Anda</span>
              </p>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {insight.kekuatanUtama.map((item, i) => (
                  <li key={i} className="leading-relaxed">
                    • {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-[#FFFBEB]/70 border border-amber-200 p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#B45309] flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Bidang Fokus Minggu Ini</span>
              </p>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {insight.fokusSeterusnya.map((item, i) => (
                  <li key={i} className="leading-relaxed">
                    • {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl bg-[#EEF2FF]/60 border border-indigo-200 p-4">
            <p className="text-xs font-bold text-[#4F46E5] mb-1">
              Cadangan Rutin di Rumah
            </p>
            <p className="text-sm text-slate-800 leading-relaxed">
              {insight.tipsIbuBapa}
            </p>
          </div>
        </div>
      )}

      {/* Subject Mastery & 7-Day Activity Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Subject Mastery Bars */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Penguasaan Mengikut Subjek
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Skor purata berdasarkan semua kuiz yang telah diselesaikan
            </p>
          </div>

          <div className="space-y-4">
            {subjectBreakdown.map((row) => (
              <div key={row.subject.id} className="space-y-2">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: row.subject.accentColor }}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-slate-900">
                      {row.subject.name}
                    </span>
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      ({row.attemptsCount} kuiz)
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-semibold">
                    <span
                      className={
                        row.masteryTone === 'emerald'
                          ? 'text-[#059669]'
                          : row.masteryTone === 'amber'
                          ? 'text-[#D97706]'
                          : row.masteryTone === 'rose'
                          ? 'text-[#DC2626]'
                          : 'text-slate-500'
                      }
                    >
                      {row.masteryLabel}
                    </span>
                    <span className="font-mono text-slate-900 tabular-nums w-10 text-right">
                      {row.accuracyPct}%
                    </span>
                  </div>
                </div>

                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${row.attemptsCount > 0 ? Math.max(6, row.accuracyPct) : 0}%`,
                      backgroundColor: row.subject.accentColor,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 7-Day Consistency Chart */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Aktiviti 7 Hari Terakhir
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Bilangan sesi kuiz yang diselesaikan setiap hari
            </p>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4 border-b border-slate-100 pb-2">
            {last7Days.map((day) => {
              const barHeightPct =
                day.count > 0 ? Math.max(18, Math.round((day.count / maxDailyCount) * 100)) : 8;
              return (
                <div
                  key={day.iso}
                  className="flex flex-col items-center justify-end h-full gap-2"
                >
                  <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
                    {day.count > 0 ? day.count : ''}
                  </span>
                  <div
                    className="w-full max-w-[32px] rounded-t-lg transition-all duration-200"
                    style={{
                      height: `${barHeightPct}%`,
                      backgroundColor: day.count > 0 ? '#0284C7' : '#E2E8F0',
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-7 gap-2 text-center">
            {last7Days.map((day) => (
              <span key={day.iso} className="text-xs text-slate-600 font-medium">
                {day.dayLabel}
              </span>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3 print:hidden">
            <span className="text-xs text-slate-600">
              Galakkan 1 kuiz 5 minit setiap hari
            </span>
            <button
              type="button"
              onClick={() =>
                onStartTopicQuiz(activeSubjects[0].id, activeSubjects[0].topics[0].id)
              }
              className="text-xs font-semibold text-[#0284C7] hover:underline cursor-pointer shrink-0"
            >
              Mulakan Latihan →
            </button>
          </div>
        </div>
      </div>

      {/* Full Detailed Quiz Log Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            Log Terperinci Penilaian Anak
          </h3>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {quizHistory.length} rekod
          </span>
        </div>

        {quizHistory.length === 0 ? (
          <div className="p-6 text-sm text-slate-600">
            Tiada rekod kuiz lagi. Apabila anak anda menyelesaikan mana-mana kuiz, skor dan ketepatan akan dipaparkan di sini secara automatik.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">Subjek &amp; Topik</th>
                  <th className="px-6 py-3 font-semibold">Tahap</th>
                  <th className="px-6 py-3 font-semibold text-right">Skor</th>
                  <th className="px-6 py-3 font-semibold text-right">Ketepatan</th>
                  <th className="px-6 py-3 font-semibold text-right">XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quizHistory.map((attempt) => {
                  const pct = Math.round(
                    (attempt.score / Math.max(1, attempt.totalQuestions)) * 100
                  );
                  return (
                    <tr key={attempt.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {attempt.subjectName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {attempt.topicTitle}
                        </p>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-600">
                        {attempt.gradeLevel}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {attempt.score}/{attempt.totalQuestions}
                      </td>
                      <td
                        className={`px-6 py-3.5 text-right font-mono font-semibold tabular-nums ${
                          pct >= 80
                            ? 'text-[#059669]'
                            : pct >= 60
                            ? 'text-[#D97706]'
                            : 'text-[#DC2626]'
                        }`}
                      >
                        {pct}%
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono font-semibold text-[#0284C7] tabular-nums">
                        +{attempt.xpEarned}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
