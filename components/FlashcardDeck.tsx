'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Plus,
  Trash2,
  RotateCw,
} from 'lucide-react';
import {
  GRADE_LEVELS,
  getSubjectsForGrade,
  getStarterFlashcardsForGrade,
  type GradeLevel,
  type SubjectId,
} from '@/lib/curriculum';
import {
  createFlashcard,
  toggleFlashcardMastered,
  removeFlashcard,
  type FlashcardRecord,
} from '@/lib/studentStorage';
import { useFirebase } from './FirebaseProvider';

interface FlashcardDeckProps {
  userCards: FlashcardRecord[];
  onCardsChanged: () => void;
}

interface DisplayCard {
  id: string;
  subjectId: SubjectId;
  front: string;
  back: string;
  mastered: boolean;
  isPersonal: boolean;
}

export function FlashcardDeck({
  userCards,
  onCardsChanged,
}: FlashcardDeckProps) {
  const { user, profile, guestGrade, changeGradeLevel } = useFirebase();
  const activeGrade: GradeLevel = profile?.gradeLevel || guestGrade;
  const activeSubjects = getSubjectsForGrade(activeGrade);
  const starterFlashcards = getStarterFlashcardsForGrade(activeGrade);

  const [filterSubject, setFilterSubject] = useState<'all' | SubjectId>('all');
  const [flipped, setFlipped] = useState(false);
  const [index, setIndex] = useState(0);

  const [guestCards, setGuestCards] = useState<DisplayCard[]>([]);
  const [guestMasteredIds, setGuestMasteredIds] = useState<Record<string, boolean>>({});

  const [showAddForm, setShowAddForm] = useState(false);
  const [newSubject, setNewSubject] = useState<SubjectId>('matematik');
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [saving, setSaving] = useState(false);

  const starterMapped: DisplayCard[] = starterFlashcards.map((c) => ({
    ...c,
    mastered: Boolean(guestMasteredIds[c.id]),
    isPersonal: false,
  }));

  const personalMapped: DisplayCard[] = user
    ? userCards.map((c) => ({
        id: c.id,
        subjectId: c.subjectId,
        front: c.front,
        back: c.back,
        mastered: c.mastered,
        isPersonal: true,
      }))
    : guestCards;

  const combined = [...personalMapped, ...starterMapped];
  const filtered =
    filterSubject === 'all'
      ? combined
      : combined.filter((c) => c.subjectId === filterSubject);

  const safeIndex = filtered.length > 0 ? index % filtered.length : 0;
  const activeCard = filtered[safeIndex];

  const getSubjectName = (id: SubjectId) =>
    activeSubjects.find((s) => s.id === id)?.name || 'Umum';

  const handleToggleMastered = async () => {
    if (!activeCard) return;
    if (activeCard.isPersonal && user) {
      await toggleFlashcardMastered({
        uid: user.uid,
        cardId: activeCard.id,
        mastered: !activeCard.mastered,
      });
      onCardsChanged();
    } else if (activeCard.isPersonal && !user) {
      setGuestCards((prev) =>
        prev.map((c) =>
          c.id === activeCard.id ? { ...c, mastered: !c.mastered } : c
        )
      );
    } else {
      setGuestMasteredIds((prev) => ({
        ...prev,
        [activeCard.id]: !prev[activeCard.id],
      }));
    }
  };

  const handleDeletePersonal = async () => {
    if (!activeCard || !activeCard.isPersonal) return;
    if (user) {
      await removeFlashcard(user.uid, activeCard.id);
      setFlipped(false);
      setIndex(0);
      onCardsChanged();
    } else {
      setGuestCards((prev) => prev.filter((c) => c.id !== activeCard.id));
      setFlipped(false);
      setIndex(0);
    }
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedFront = newFront.trim();
    const trimmedBack = newBack.trim();
    if (!trimmedFront || !trimmedBack) return;

    setSaving(true);
    try {
      if (user) {
        await createFlashcard({
          uid: user.uid,
          subjectId: newSubject,
          front: trimmedFront,
          back: trimmedBack,
        });
        onCardsChanged();
      } else {
        setGuestCards((prev) => [
          {
            id: `guest-${Date.now()}`,
            subjectId: newSubject,
            front: trimmedFront.slice(0, 300),
            back: trimmedBack.slice(0, 1000),
            mastered: false,
            isPersonal: true,
          },
          ...prev,
        ]);
      }
      setNewFront('');
      setNewBack('');
      setShowAddForm(false);
      setIndex(0);
      setFlipped(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="flashcard-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Ingatan Aktif · {activeGrade} · {filtered.length} Kad Tersedia
          </p>
          <h2 id="flashcard-heading" className="text-2xl font-semibold text-slate-900 mt-1">
            Kad Imbas Ulang Kaji Pantas
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <select
            aria-label="Pilih tahap kad imbas"
            value={activeGrade}
            onChange={(e) => {
              changeGradeLevel(e.target.value as GradeLevel);
              setIndex(0);
              setFlipped(false);
            }}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-[#0284C7] cursor-pointer min-h-[40px]"
          >
            {GRADE_LEVELS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0F172A] text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{showAddForm ? 'Tutup Borang' : 'Tambah Kad Imbas'}</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => {
            setFilterSubject('all');
            setIndex(0);
            setFlipped(false);
          }}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            filterSubject === 'all'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Semua Subjek
        </button>
        {activeSubjects.map((subj) => (
          <button
            key={subj.id}
            type="button"
            onClick={() => {
              setFilterSubject(subj.id);
              setIndex(0);
              setFlipped(false);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filterSubject === subj.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {subj.name}
          </button>
        ))}
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreateCard}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 max-w-2xl"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label
                htmlFor="fc-subject"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Subjek
              </label>
              <select
                id="fc-subject"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value as SubjectId)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-[#0284C7]"
              >
                {activeSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="fc-front"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Soalan / Istilah (Hadapan)
              </label>
              <input
                id="fc-front"
                type="text"
                maxLength={300}
                required
                placeholder="Contoh: 1 jam bersamaan berapa minit?"
                value={newFront}
                onChange={(e) => setNewFront(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0284C7]"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="fc-back"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Jawapan / Penerangan (Belakang)
            </label>
            <textarea
              id="fc-back"
              rows={2}
              maxLength={1000}
              required
              placeholder="Contoh: 1 jam = 60 minit."
              value={newBack}
              onChange={(e) => setNewBack(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0284C7]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0284C7] text-white hover:bg-[#0369A1] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan Kad'}
            </button>
          </div>
        </form>
      )}

      {activeCard ? (
        <div className="max-w-2xl mx-auto space-y-4">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0284C7] cursor-pointer"
          >
            <motion.div
              key={`${activeCard.id}-${flipped ? 'back' : 'front'}`}
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className={`min-h-[260px] rounded-2xl border p-6 sm:p-8 flex flex-col justify-between transition-colors ${
                flipped
                  ? 'bg-[#EFF6FF] border-[#0284C7]/40'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  {getSubjectName(activeCard.subjectId)}
                  <span aria-hidden="true"> · </span>
                  {flipped ? 'Jawapan' : 'Soalan'}
                </span>
                <span className="font-mono tabular-nums">
                  {safeIndex + 1} / {filtered.length}
                </span>
              </div>

              <div className="my-6 text-center px-2">
                <p
                  className={`leading-relaxed ${
                    flipped
                      ? 'text-base sm:text-lg font-medium text-slate-800'
                      : 'text-xl sm:text-2xl font-semibold text-slate-900'
                  }`}
                >
                  {flipped ? activeCard.back : activeCard.front}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Klik kad untuk pusingkan</span>
                </span>
                {activeCard.mastered && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sudah Faham</span>
                  </span>
                )}
              </div>
            </motion.div>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setIndex((prev) =>
                    prev === 0 ? filtered.length - 1 : prev - 1
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer min-h-[40px]"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Sebelum</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setIndex((prev) => (prev + 1) % filtered.length);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer min-h-[40px]"
              >
                <span>Seterusnya</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {activeCard.isPersonal && (
                <button
                  type="button"
                  onClick={handleDeletePersonal}
                  aria-label="Padam kad imbas"
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer min-h-[40px]"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Padam</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleToggleMastered}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[40px] ${
                  activeCard.mastered
                    ? 'bg-emerald-50 text-[#059669] border border-emerald-200'
                    : 'bg-[#059669] text-white hover:bg-emerald-700'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>
                  {activeCard.mastered ? 'Dikuasai' : 'Tanda Sudah Faham'}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-600">
          Tiada kad imbas ditemui untuk subjek ini. Tambah kad baharu di atas!
        </div>
      )}
    </section>
  );
}
