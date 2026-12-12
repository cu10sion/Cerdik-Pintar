'use client';

import React, { useState } from 'react';
import Markdown from 'react-markdown';
import { Send, BookmarkPlus, Check, Loader2, BookOpen } from 'lucide-react';
import {
  getSubjectsForGrade,
  isPrimaryGrade,
  GRADE_LEVELS,
  type SubjectId,
  type GradeLevel,
} from '@/lib/curriculum';
import {
  createFlashcard,
  saveTutorMessage,
  type TutorMessageRecord,
} from '@/lib/studentStorage';
import { useFirebase } from './FirebaseProvider';

interface TutorWorkspaceProps {
  savedMessages: TutorMessageRecord[];
  onDataUpdated: () => void;
}

interface TutorTurnResult {
  subjectId: SubjectId;
  question: string;
  reply: string;
  flashcardFront: string;
  flashcardBack: string;
  savedAsCard: boolean;
}

const PRIMARY_SUGGESTED_PROMPTS: { subjectId: SubjectId; text: string }[] = [
  {
    subjectId: 'kafa_ulum',
    text: 'Apakah perbezaan antara Najis Mukhaffafah, Mutawassitah dan Mughallazah dalam silibus UPKK?',
  },
  {
    subjectId: 'kafa_jawi',
    text: 'Senaraikan huruf pemutus Jawi yang tidak boleh disambung selepasnya beserta contoh perkataan.',
  },
  {
    subjectId: 'kafa_sirah',
    text: 'Ceritakan secara ringkas peristiwa Nabi Muhammad SAW menerima wahyu pertama di Gua Hira’.',
  },
  {
    subjectId: 'kafa_arab',
    text: 'Beri maksud dan contoh ayat mudah Bahasa Arab untuk "كِتَابٌ", "مَدْرَسَةٌ" dan "هُوَ / هِيَ".',
  },
  {
    subjectId: 'matematik',
    text: 'Macam mana cara senang nak kira baki duit RM20 kalau beli roti RM4.50 dan susu RM6.00?',
  },
  {
    subjectId: 'sains',
    text: 'Kenapa katak boleh bernafas di darat dan juga di dalam air? Apakah organnya?',
  },
];

const SECONDARY_SUGGESTED_PROMPTS: { subjectId: SubjectId; text: string }[] = [
  {
    subjectId: 'matematik',
    text: 'Terangkan cara mencari kecerunan dan pintasan-y daripada persamaan 2y = 6x - 8.',
  },
  {
    subjectId: 'sains',
    text: 'Apakah perbezaan fungsi Xilem dan Floem dalam sistem pengangkutan tumbuhan?',
  },
  {
    subjectId: 'sejarah',
    text: 'Mengapakah Melaka menjadi pelabuhan entrepot yang maju pada abad ke-15?',
  },
  {
    subjectId: 'bahasa_melayu',
    text: 'Bila kita patut gunakan kata sendi "dari" berbanding "daripada"? Berikan contoh.',
  },
];

export function TutorWorkspace({
  savedMessages,
  onDataUpdated,
}: TutorWorkspaceProps) {
  const { user, profile, guestGrade, changeGradeLevel } = useFirebase();
  const activeGrade: GradeLevel = profile?.gradeLevel || guestGrade;
  const activeSubjects = getSubjectsForGrade(activeGrade);
  const suggestedPrompts = isPrimaryGrade(activeGrade)
    ? PRIMARY_SUGGESTED_PROMPTS
    : SECONDARY_SUGGESTED_PROMPTS;

  const [subjectId, setSubjectId] = useState<SubjectId>('matematik');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestTurn, setLatestTurn] = useState<TutorTurnResult | null>(null);
  const [savingCard, setSavingCard] = useState(false);

  const selectedSubject =
    activeSubjects.find((s) => s.id === subjectId) || activeSubjects[0];

  const askTutor = async (promptText: string, subjId: SubjectId) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    const subj = activeSubjects.find((s) => s.id === subjId) || activeSubjects[0];
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: subj.name,
          gradeLevel: activeGrade,
          question: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mendapatkan jawapan Cikgu AI.');
      }

      setLatestTurn({
        subjectId: subj.id,
        question: trimmed,
        reply: data.reply,
        flashcardFront: data.flashcardFront,
        flashcardBack: data.flashcardBack,
        savedAsCard: false,
      });

      if (user) {
        await saveTutorMessage({
          uid: user.uid,
          subjectId: subj.id,
          question: trimmed,
          answer: data.reply,
        });
        onDataUpdated();
      }
      setQuestion('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Berlaku ralat semasa menghubungi Cikgu AI.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    askTutor(question, subjectId);
  };

  const handleSaveAsFlashcard = async () => {
    if (!latestTurn || latestTurn.savedAsCard) return;
    if (!user) {
      setError('Sila log masuk Google untuk menyimpan kad imbas ke akaun anda.');
      return;
    }
    setSavingCard(true);
    try {
      await createFlashcard({
        uid: user.uid,
        subjectId: latestTurn.subjectId,
        front: latestTurn.flashcardFront,
        back: latestTurn.flashcardBack,
      });
      setLatestTurn((prev) => (prev ? { ...prev, savedAsCard: true } : null));
      onDataUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan kad imbas.');
    } finally {
      setSavingCard(false);
    }
  };

  return (
    <section aria-labelledby="tutor-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Pembimbing Peribadi · {activeGrade} · Kurikulum Malaysia
          </p>
          <h2 id="tutor-heading" className="text-2xl font-semibold text-slate-900 mt-1">
            Tanya Cikgu AI Langkah demi Langkah
          </h2>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <label htmlFor="tutor-grade-select" className="text-xs font-medium text-slate-600">
            Tahap:
          </label>
          <select
            id="tutor-grade-select"
            value={activeGrade}
            onChange={(e) => void changeGradeLevel(e.target.value as GradeLevel)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-[#0284C7] cursor-pointer"
          >
            {GRADE_LEVELS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Question Composer & Latest Answer */}
        <div className="lg:col-span-7 space-y-5">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
              {activeSubjects.map((subj) => (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => setSubjectId(subj.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    subjectId === subj.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {subj.name}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="tutor-question" className="sr-only">
                Soalan untuk Cikgu AI
              </label>
              <textarea
                id="tutor-question"
                rows={3}
                maxLength={500}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={`Tanya apa-apa topik ${selectedSubject.name} (${activeGrade})...`}
                className="w-full px-3.5 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#0284C7] resize-none"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {question.length}/500
              </span>
              <button
                type="submit"
                disabled={loading || !question.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0284C7] text-white text-xs font-semibold hover:bg-[#0369A1] disabled:opacity-60 transition-colors cursor-pointer min-h-[40px]"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Menyediakan Penerangan...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Hantar Soalan</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Latest AI Response */}
          {latestTurn ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="pb-4 border-b border-slate-100">
                <p className="text-xs font-medium text-slate-500">
                  Soalan Anda · {activeSubjects.find((s) => s.id === latestTurn.subjectId)?.name}
                </p>
                <p className="text-base font-semibold text-slate-900 mt-1">
                  {latestTurn.question}
                </p>
              </div>

              <div className="prose prose-sm prose-slate max-w-none leading-relaxed">
                <Markdown>{latestTurn.reply}</Markdown>
              </div>

              {/* Flashcard Suggestion Action */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">Cadangan Kad Imbas: </span>
                  <span>{latestTurn.flashcardFront}</span>
                </div>
                <button
                  type="button"
                  disabled={savingCard || latestTurn.savedAsCard}
                  onClick={handleSaveAsFlashcard}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                    latestTurn.savedAsCard
                      ? 'bg-emerald-50 text-[#059669] border border-emerald-200'
                      : 'bg-[#0F172A] text-white hover:bg-slate-800'
                  }`}
                >
                  {latestTurn.savedAsCard ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Disimpan ke Kad Imbas</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Simpan sebagai Kad Imbas</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <p className="text-xs font-semibold text-slate-900">
                Contoh Soalan Sesuai untuk {activeGrade}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {suggestedPrompts.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setSubjectId(item.subjectId);
                      askTutor(item.text, item.subjectId);
                    }}
                    className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-[#0284C7] hover:bg-[#EFF6FF]/40 transition-colors text-xs text-slate-700 leading-relaxed cursor-pointer"
                  >
                    <span className="block font-semibold text-slate-900 mb-1">
                      {activeSubjects.find((s) => s.id === item.subjectId)?.name}
                    </span>
                    <span>{item.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Saved Notes Archive */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <BookOpen className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              <span>Nota Tersimpan Cikgu AI</span>
            </div>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {savedMessages.length} nota
            </span>
          </div>

          {!user ? (
            <p className="text-xs text-slate-600 leading-relaxed py-4">
              Log masuk Google untuk menyimpan setiap penerangan Cikgu AI secara automatik bagi rujukan ulang kaji sebelum peperiksaan.
            </p>
          ) : savedMessages.length === 0 ? (
            <p className="text-xs text-slate-600 leading-relaxed py-4">
              Belum ada nota tersimpan. Ajukan soalan pertama anda kepada Cikgu AI di sebelah kiri.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto pr-1">
              {savedMessages.map((msg) => (
                <div key={msg.id} className="py-3.5 space-y-1.5">
                  <p className="text-xs text-slate-500">
                    {activeSubjects.find((s) => s.id === msg.subjectId)?.name || 'Umum'}
                  </p>
                  <p className="text-sm font-semibold text-slate-900">
                    {msg.question}
                  </p>
                  <div className="prose prose-xs prose-slate max-w-none text-slate-600 line-clamp-4">
                    <Markdown>{msg.answer}</Markdown>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
