'use client';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import type { GradeLevel, SubjectId } from './curriculum';

export interface StudentProfile {
  uid: string;
  displayName: string;
  email: string;
  gradeLevel: GradeLevel;
  xp: number;
  streakDays: number;
  lastStudyDate: string;
  quizzesCompleted: number;
  totalCorrect: number;
  totalAnswered: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface QuizAttemptRecord {
  id: string;
  userId: string;
  subjectId: SubjectId;
  subjectName: string;
  topicTitle: string;
  gradeLevel: GradeLevel;
  score: number;
  totalQuestions: number;
  xpEarned: number;
  createdAt?: Timestamp;
}

export interface FlashcardRecord {
  id: string;
  userId: string;
  subjectId: SubjectId;
  front: string;
  back: string;
  mastered: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface TutorMessageRecord {
  id: string;
  userId: string;
  subjectId: SubjectId;
  question: string;
  answer: string;
  createdAt?: Timestamp;
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function ensureStudentProfile(params: {
  uid: string;
  displayName: string;
  email: string;
  defaultGrade?: GradeLevel;
}): Promise<StudentProfile> {
  const path = `users/${params.uid}`;
  const ref = doc(db, 'users', params.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as StudentProfile;
    }
    const newProfile: Omit<StudentProfile, 'createdAt' | 'updatedAt'> & {
      createdAt: ReturnType<typeof serverTimestamp>;
      updatedAt: ReturnType<typeof serverTimestamp>;
    } = {
      uid: params.uid,
      displayName: (params.displayName || 'Pelajar Cerdik').trim().slice(0, 80),
      email: (params.email || 'pelajar@cerdik.my').trim().slice(0, 160),
      gradeLevel: params.defaultGrade || 'Tahun 4',
      xp: 0,
      streakDays: 0,
      lastStudyDate: '',
      quizzesCompleted: 0,
      totalCorrect: 0,
      totalAnswered: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newProfile);
    const created = await getDoc(ref);
    return created.data() as StudentProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateStudentGradeLevel(
  uid: string,
  gradeLevel: GradeLevel
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      gradeLevel,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordQuizCompletion(params: {
  profile: StudentProfile;
  subjectId: SubjectId;
  subjectName: string;
  topicTitle: string;
  gradeLevel: GradeLevel;
  score: number;
  totalQuestions: number;
}): Promise<{ xpEarned: number; updatedProfile: StudentProfile }> {
  const { profile, subjectId, subjectName, topicTitle, gradeLevel, score, totalQuestions } = params;
  const safeTotal = Math.max(1, Math.min(50, Math.round(totalQuestions)));
  const safeScore = Math.max(0, Math.min(safeTotal, Math.round(score)));
  const xpEarned = Math.min(1000, safeScore * 20 + 15);

  const today = getTodayIsoDate();
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  let nextStreak = profile.streakDays;
  if (profile.lastStudyDate === today) {
    nextStreak = Math.max(1, profile.streakDays);
  } else if (profile.lastStudyDate === yesterday) {
    nextStreak = Math.min(3650, profile.streakDays + 1);
  } else {
    nextStreak = 1;
  }

  const nextProfileFields = {
    xp: Math.min(10000000, profile.xp + xpEarned),
    streakDays: nextStreak,
    lastStudyDate: today,
    quizzesCompleted: Math.min(100000, profile.quizzesCompleted + 1),
    totalCorrect: Math.min(1000000, profile.totalCorrect + safeScore),
    totalAnswered: Math.min(1000000, profile.totalAnswered + safeTotal),
    updatedAt: serverTimestamp(),
  };

  const userPath = `users/${profile.uid}`;
  try {
    await updateDoc(doc(db, 'users', profile.uid), nextProfileFields);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }

  const attemptsPath = `users/${profile.uid}/quizAttempts`;
  try {
    await addDoc(collection(db, 'users', profile.uid, 'quizAttempts'), {
      userId: profile.uid,
      subjectId: subjectId.slice(0, 40),
      subjectName: subjectName.trim().slice(0, 80),
      topicTitle: topicTitle.trim().slice(0, 120),
      gradeLevel,
      score: safeScore,
      totalQuestions: safeTotal,
      xpEarned,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, attemptsPath);
  }

  return {
    xpEarned,
    updatedProfile: {
      ...profile,
      xp: nextProfileFields.xp,
      streakDays: nextProfileFields.streakDays,
      lastStudyDate: nextProfileFields.lastStudyDate,
      quizzesCompleted: nextProfileFields.quizzesCompleted,
      totalCorrect: nextProfileFields.totalCorrect,
      totalAnswered: nextProfileFields.totalAnswered,
    },
  };
}

export async function fetchQuizAttempts(uid: string): Promise<QuizAttemptRecord[]> {
  const path = `users/${uid}/quizAttempts`;
  try {
    const q = query(
      collection(db, 'users', uid, 'quizAttempts'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<QuizAttemptRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchFlashcards(uid: string): Promise<FlashcardRecord[]> {
  const path = `users/${uid}/flashcards`;
  try {
    const q = query(
      collection(db, 'users', uid, 'flashcards'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<FlashcardRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFlashcard(params: {
  uid: string;
  subjectId: SubjectId;
  front: string;
  back: string;
}): Promise<string> {
  const path = `users/${params.uid}/flashcards`;
  try {
    const docRef = await addDoc(collection(db, 'users', params.uid, 'flashcards'), {
      userId: params.uid,
      subjectId: params.subjectId.slice(0, 40),
      front: params.front.trim().slice(0, 300),
      back: params.back.trim().slice(0, 1000),
      mastered: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleFlashcardMastered(params: {
  uid: string;
  cardId: string;
  mastered: boolean;
}): Promise<void> {
  const path = `users/${params.uid}/flashcards/${params.cardId}`;
  try {
    await updateDoc(doc(db, 'users', params.uid, 'flashcards', params.cardId), {
      mastered: params.mastered,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeFlashcard(uid: string, cardId: string): Promise<void> {
  const path = `users/${uid}/flashcards/${cardId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'flashcards', cardId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchTutorMessages(uid: string): Promise<TutorMessageRecord[]> {
  const path = `users/${uid}/tutorMessages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'tutorMessages'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TutorMessageRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTutorMessage(params: {
  uid: string;
  subjectId: SubjectId;
  question: string;
  answer: string;
}): Promise<string> {
  const path = `users/${params.uid}/tutorMessages`;
  try {
    const docRef = await addDoc(collection(db, 'users', params.uid, 'tutorMessages'), {
      userId: params.uid,
      subjectId: params.subjectId.slice(0, 40),
      question: params.question.trim().slice(0, 500),
      answer: params.answer.trim().slice(0, 4000),
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
