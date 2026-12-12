'use client';

import React, { useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
  Flame,
  GraduationCap,
  Layers,
  MessageSquareText,
  Trophy,
  BarChart3,
} from 'lucide-react';
import {
  getSubjectsForGrade,
  isPrimaryGrade,
  isKafaSubject,
  GRADE_LEVELS,
  type SubjectId,
  type GradeLevel,
  type SubjectDefinition,
} from '@/lib/curriculum';
import type { QuizAttemptRecord } from '@/lib/studentStorage';
import { useFirebase } from './FirebaseProvider';
import type { WorkspaceTab } from './Navbar';

import heroStudyImg from '@/src/assets/images/hero_cerdik_study_1796989005494.jpg';
import mathImg from '@/src/assets/images/subject_matematik_1796989005141.jpg';
import scienceImg from '@/src/assets/images/subject_sains_1796989005607.jpg';
import historyImg from '@/src/assets/images/subject_sejarah_1796989006285.jpg';
import bahasaImg from '@/src/assets/images/subject_bahasa_1796989008054.jpg';

const SUBJECT_IMAGE_MAP: Partial<Record<SubjectId, StaticImageData>> = {
  matematik: mathImg,
  sains: scienceImg,
  sejarah: historyImg,
  bahasa_melayu: bahasaImg,
};

interface GuestStats {
  xp: number;
  streakDays: number;
  quizzesCompleted: number;
  totalCorrect: number;
  totalAnswered: number;
}

interface SubjectOverviewProps {
  guestStats: GuestStats;
  quizHistory: QuizAttemptRecord[];
  onStartTopicQuiz: (subjectId: SubjectId, topicId: string) => void;
  onNavigateTab: (tab: WorkspaceTab) => void;
}

export function SubjectOverview({
  guestStats,
  quizHistory,
  onStartTopicQuiz,
  onNavigateTab,
}: SubjectOverviewProps) {
  const { user, profile, changeGradeLevel, guestGrade, signIn } = useFirebase();
  const [heroImgError, setHeroImgError] = useState(false);
  const [subjectTrack, setSubjectTrack] = useState<'all' | 'teras' | 'kafa'>('all');

  const activeGrade: GradeLevel = profile?.gradeLevel || guestGrade;
  const activeSubjects = getSubjectsForGrade(activeGrade);
  const primaryMode = isPrimaryGrade(activeGrade);
  const displayedSubjects = !primaryMode
    ? activeSubjects
    : subjectTrack === 'kafa'
    ? activeSubjects.filter((s) => isKafaSubject(s.id))
    : subjectTrack === 'teras'
    ? activeSubjects.filter((s) => !isKafaSubject(s.id))
    : activeSubjects;
  const kafaCount = activeSubjects.filter((s) => isKafaSubject(s.id)).length;
  const terasCount = activeSubjects.length - kafaCount;
  const firstSubject = activeSubjects[0];
  const firstTopic = firstSubject.topics[0];
  const scienceSubject =
    activeSubjects.find((s) => s.id === 'sains') || firstSubject;
  const stats = profile
    ? {
        xp: profile.xp,
        streakDays: profile.streakDays,
        quizzesCompleted: profile.quizzesCompleted,
        totalCorrect: profile.totalCorrect,
        totalAnswered: profile.totalAnswered,
      }
    : guestStats;

  const accuracyPct =
    stats.totalAnswered > 0
      ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
      : 0;

  return (
    <div className="space-y-10">
      {/* Colorful & Inviting 2-Column Hero Stage */}
      <section className="rounded-3xl bg-gradient-to-br from-[#EFF6FF] via-[#F0FDF4] to-[#FFFBEB] border border-slate-200 p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-semibold text-[#0284C7]">
              Kurikulum KSSR, KAFA (UPKK) &amp; KSSM · Tahun 4 hingga Tingkatan 5
            </p>
            <h1
              className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Belajar Lebih Seronok &amp; Teratur Setiap Hari
            </h1>
            <p className="text-base text-slate-700 leading-relaxed max-w-xl">
              Latih diri dengan kuiz sekolah &amp; peperiksaan UPKK (KAFA), kad imbas interaktif, makmal sains &amp; matematik, serta bimbingan Cikgu AI—lengkap dengan laporan kemajuan untuk ibu bapa.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="grade-select"
                className="text-xs font-semibold text-slate-700"
              >
                Pilih Tahap Anda:
              </label>
              <select
                id="grade-select"
                value={activeGrade}
                onChange={(e) => changeGradeLevel(e.target.value as GradeLevel)}
                className="px-3.5 py-2 text-sm font-semibold rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-[#0284C7] cursor-pointer shadow-xs"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartTopicQuiz(firstSubject.id, firstTopic.id)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0369A1] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <span>Mula Kuiz Harian</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('parents')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#4F46E5]/30 bg-white text-[#4F46E5] text-sm font-semibold hover:bg-[#EEF2FF]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <BarChart3 className="w-4 h-4" aria-hidden="true" />
                <span>Laporan Ibu Bapa</span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 bg-white">
          {!heroImgError ? (
            <Image
              src={heroStudyImg}
              alt="Meja belajar moden dengan buku nota grid, jangka lukis tembaga dan pen"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-sky-50 to-emerald-50 p-8 text-center">
              <BookOpen className="w-10 h-10 text-[#0284C7] mb-3" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-800">
                Ruang Belajar Cerdik
              </p>
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent"
          />
          <div className="absolute bottom-5 left-5 right-5 text-white">
            <p className="text-xs font-medium text-sky-200">
              {user
                ? `Selamat kembali, ${profile?.displayName || user.displayName}`
                : 'Akses Pantas Tanpa Daftar'}
            </p>
            <p className="text-base font-semibold mt-0.5">
              Kuiz interaktif, kad imbas &amp; pemantauan ibu bapa
            </p>
          </div>
        </div>
      </section>

      {/* Easy-to-Use 4-Module Colorful Quick Hub */}
      <section aria-label="Laluan Pantas Modul Pembelajaran" className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Pilih Aktiviti Pembelajaran
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigateTab('quiz')}
            className="text-left bg-white border border-slate-200 hover:border-[#0284C7] rounded-2xl overflow-hidden transition-colors cursor-pointer group"
          >
            <div className="h-1.5 w-full bg-[#0284C7]" />
            <div className="p-5 flex items-start gap-4">
              <span className="w-10 h-10 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 group-hover:text-[#0284C7] transition-colors">
                  Kuiz Pintar
                </p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Jawab soalan topik atau jana set baharu AI.
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('flashcards')}
            className="text-left bg-white border border-slate-200 hover:border-[#059669] rounded-2xl overflow-hidden transition-colors cursor-pointer group"
          >
            <div className="h-1.5 w-full bg-[#059669]" />
            <div className="p-5 flex items-start gap-4">
              <span className="w-10 h-10 rounded-xl bg-[#D1FAE5] text-[#059669] flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 group-hover:text-[#059669] transition-colors">
                  Kad Imbas
                </p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Hafal formula &amp; fakta penting dengan pantas.
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('lab')}
            className="text-left bg-white border border-slate-200 hover:border-[#D97706] rounded-2xl overflow-hidden transition-colors cursor-pointer group"
          >
            <div className="h-1.5 w-full bg-[#D97706]" />
            <div className="p-5 flex items-start gap-4">
              <span className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
                <FlaskConical className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 group-hover:text-[#D97706] transition-colors">
                  Makmal Konsep
                </p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {primaryMode
                    ? 'Teroka pecahan visual & simulasi fotosintesis.'
                    : 'Teroka graf matematik & simulasi fotosintesis.'}
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('tutor')}
            className="text-left bg-white border border-slate-200 hover:border-[#4F46E5] rounded-2xl overflow-hidden transition-colors cursor-pointer group"
          >
            <div className="h-1.5 w-full bg-[#4F46E5]" />
            <div className="p-5 flex items-start gap-4">
              <span className="w-10 h-10 rounded-xl bg-[#E0E7FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                <MessageSquareText className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 group-hover:text-[#4F46E5] transition-colors">
                  Tanya Cikgu AI
                </p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Penerangan mudah faham langkah demi langkah.
                </p>
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Colorful 4-Column Progress KPI Strip */}
      <section aria-label="Ringkasan Prestasi Pelajar" className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900">
            Kemajuan Semasa Anda
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('parents')}
            className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
          >
            Lihat Laporan Ibu Bapa →
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
            <span className="w-10 h-10 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">Jumlah XP</p>
              <p className="text-xl sm:text-2xl font-mono font-bold text-[#0284C7] tabular-nums">
                {stats.xp} XP
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
            <span className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">Rentetan Harian</p>
              <p className="text-xl sm:text-2xl font-mono font-bold text-[#D97706] tabular-nums">
                {stats.streakDays} Hari
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
            <span className="w-10 h-10 rounded-xl bg-[#D1FAE5] text-[#059669] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">Kuiz Selesai</p>
              <p className="text-xl sm:text-2xl font-mono font-bold text-[#059669] tabular-nums">
                {stats.quizzesCompleted} Sesi
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
            <span className="w-10 h-10 rounded-xl bg-[#E0E7FF] text-[#4F46E5] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">Ketepatan</p>
              <p className="text-xl sm:text-2xl font-mono font-bold text-[#4F46E5] tabular-nums">
                {accuracyPct}%
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Colorful Subject Catalog Grid */}
      <section aria-labelledby="subjects-heading" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Katalog Subjek · {activeGrade}
            </p>
            <h2 id="subjects-heading" className="text-2xl font-semibold text-slate-900 mt-1">
              Pilih Subjek untuk Mula Berlatih
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {primaryMode && kafaCount > 0 && (
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setSubjectTrack('all')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    subjectTrack === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Semua ({activeSubjects.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSubjectTrack('teras')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    subjectTrack === 'teras'
                      ? 'bg-[#0284C7] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Teras KSSR ({terasCount})
                </button>
                <button
                  type="button"
                  onClick={() => setSubjectTrack('kafa')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    subjectTrack === 'kafa'
                      ? 'bg-[#047857] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  KAFA · UPKK ({kafaCount})
                </button>
              </div>
            )}

            {!user && (
              <button
                type="button"
                onClick={() => signIn()}
                className="text-xs font-semibold text-[#0284C7] hover:underline cursor-pointer"
              >
                Log masuk Google untuk simpan kemajuan anda →
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedSubjects.map((subj) => {
            const imgSrc = SUBJECT_IMAGE_MAP[subj.id];
            const totalQuestions = subj.topics.reduce(
              (acc, t) => acc + t.questions.length,
              0
            );

            return (
              <article
                key={subj.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Vibrant Top Color Accent Band */}
                  <div
                    className="h-1.5 w-full"
                    style={{ backgroundColor: subj.accentColor }}
                  />

                  <div className="relative aspect-[4/3] w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
                    {imgSrc ? (
                      <Image
                        src={imgSrc}
                        alt={`Ilustrasi subjek ${subj.name}`}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    ) : (
                      <SubjectTypographicCover subj={subj} primaryMode={primaryMode} />
                    )}
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="text-xs text-slate-500">
                      <span style={{ color: subj.accentColor }} className="font-semibold">
                        {subj.code}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{subj.topics.length} Topik</span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{totalQuestions} Soalan Teras</span>
                    </div>

                    <h3 className="text-xl font-semibold text-slate-900">
                      {subj.name}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {subj.tagline}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-2">
                  {subj.topics.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => onStartTopicQuiz(subj.id, topic.id)}
                      style={{ backgroundColor: subj.surfaceTint }}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/80 hover:border-slate-300 transition-colors text-left cursor-pointer min-h-[44px]"
                    >
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        {topic.title}
                      </span>
                      <span
                        style={{ color: subj.accentColor }}
                        className="inline-flex items-center gap-1 text-xs font-semibold shrink-0"
                      >
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="tabular-nums">{topic.durationMinutes}m</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recent Quiz History */}
      <section aria-labelledby="history-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="history-heading" className="text-xl font-semibold text-slate-900">
            Rekod Kuiz Terkini
          </h2>
          {quizHistory.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigateTab('parents')}
              className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
            >
              Analisis Penuh Ibu Bapa →
            </button>
          )}
        </div>

        {quizHistory.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span>
              Belum ada kuiz diselesaikan lagi. Pilih mana-mana topik di atas untuk mengumpul XP pertama anda!
            </span>
            <button
              type="button"
              onClick={() =>
                onStartTopicQuiz(scienceSubject.id, scienceSubject.topics[0].id)
              }
              className="px-4 py-2.5 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-emerald-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cuba Kuiz Sains Sekarang
            </button>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-200">
            {quizHistory.slice(0, 5).map((attempt) => (
              <div
                key={attempt.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {attempt.subjectName} — {attempt.topicTitle}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {attempt.gradeLevel}
                  </p>
                </div>

                <div className="flex items-center gap-5 text-xs font-mono tabular-nums">
                  <span className="inline-flex items-center gap-1 text-[#059669] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {attempt.score}/{attempt.totalQuestions} Betul
                    </span>
                  </span>
                  <span className="font-semibold text-[#0284C7]">
                    +{attempt.xpEarned} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

const KAFA_COVER_CONFIG: Partial<
  Record<
    SubjectId,
    {
      gradient: string;
      badge: string;
      headline: string;
      caption: string;
      isScript?: boolean;
    }
  >
> = {
  kafa_ulum: {
    gradient: 'from-[#D1FAE5] via-[#ECFDF5] to-[#E0F2FE]',
    badge: 'JAKIM · UPKK',
    headline: 'Akidah & Ibadah Harian',
    caption: 'Rukun Iman, bersuci, wuduk, solat & puasa.',
  },
  kafa_sirah: {
    gradient: 'from-[#FEF3C7] via-[#FFFBEB] to-[#FFEDD5]',
    badge: 'JAKIM · UPKK',
    headline: 'Sirah Nabi Muhammad SAW',
    caption: 'Kelahiran mulia, wahyu Gua Hira’ & Hijrah.',
  },
  kafa_adab: {
    gradient: 'from-[#EDE9FE] via-[#F5F3FF] to-[#E0E7FF]',
    badge: 'JAKIM · UPKK',
    headline: 'Akhlak & Adab Islamiah',
    caption: 'Adab ibu bapa, guru, masjid, al-Quran & jiran.',
  },
  kafa_jawi: {
    gradient: 'from-[#FFE4E6] via-[#FFF1F2] to-[#FFFBEB]',
    badge: 'JAKIM · UPKK',
    headline: 'توليسن جاوي · سكوله',
    caption: 'Huruf tunggal, huruf pemutus, imbuhan & khat.',
    isScript: true,
  },
  kafa_arab: {
    gradient: 'from-[#CFFAFE] via-[#ECFEFF] to-[#E0F2FE]',
    badge: 'JAKIM · UPKK',
    headline: 'السَّلَامُ عَلَيْكُمْ',
    caption: 'Ucapan salam, nombor, dhomir & kosa kata.',
    isScript: true,
  },
};

function SubjectTypographicCover({
  subj,
  primaryMode,
}: {
  subj: SubjectDefinition;
  primaryMode: boolean;
}) {
  const kafa = KAFA_COVER_CONFIG[subj.id];
  if (kafa) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${kafa.gradient} p-6 flex flex-col justify-between`}
      >
        <div
          className="flex items-center justify-between text-xs font-mono font-semibold"
          style={{ color: subj.accentColor }}
        >
          <span>{subj.code}</span>
          <span>{kafa.badge}</span>
        </div>
        <div className="space-y-2 my-auto">
          <p
            dir={kafa.isScript ? 'rtl' : undefined}
            className={`${
              kafa.isScript ? 'text-2xl sm:text-3xl text-right' : 'text-2xl'
            } font-display font-bold text-slate-900 leading-tight`}
          >
            {kafa.headline}
          </p>
          <div
            className={`h-1 w-14 rounded-full ${kafa.isScript ? 'ml-auto' : ''}`}
            style={{ backgroundColor: subj.accentColor }}
          />
        </div>
        <p className="text-xs text-slate-700">{kafa.caption}</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#CCFBF1] via-[#F0FDFA] to-[#E0F2FE] p-6 flex flex-col justify-between">
      <div className="flex items-center justify-between text-xs font-mono font-semibold text-[#0F766E]">
        <span>{subj.code}</span>
        <span>{primaryMode ? 'CEFR A1–A2' : 'CEFR B1–B2'}</span>
      </div>
      <div className="space-y-2 my-auto">
        <p className="text-2xl font-display font-bold text-slate-900 leading-tight">
          {primaryMode
            ? 'Everyday English, Verbs & Stories'
            : 'Grammar, Idioms & Critical Reading'}
        </p>
        <div className="h-1 w-14 rounded-full bg-[#0D9488]" />
      </div>
      <p className="text-xs text-slate-700">
        {primaryMode
          ? 'Latihan ayat mudah harian dan kefahaman asas.'
          : 'Latihan struktur ayat dan kefahaman teks dwibahasa.'}
      </p>
    </div>
  );
}

