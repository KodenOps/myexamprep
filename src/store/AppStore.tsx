import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  AnswerRecord,
  AppState,
  AvatarId,
  DailyQuizAttempt,
  DeviceProfile,
  ExamAttempt,
  FlashcardSession,
  LearningLog,
  Profile,
  SubjectId,
  SubjectScore,
  SubjectSelection,
  TopicAttempt,
} from '../types';
import { QUESTION_MAP } from '../data/questions';
import { dayKey } from '../lib/date';
import { computeFingerprint, computeHashedIp, getOrCreateDeviceKey } from '../lib/device';
import { isSupabaseConfigured } from '../lib/supabase';
import { pullStateFromCloud, pushStateToCloud, type CloudSnapshot } from '../lib/sync';

const STORAGE_KEY = 'myexamprep:state:v1';

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function freshDevice(): DeviceProfile {
  return {
    key: getOrCreateDeviceKey(),
    fingerprint: null,
    ipHash: null,
    syncState: 'local',
    lastSyncedAt: null,
  };
}

function freshState(): AppState {
  return {
    version: 1,
    profile: null,
    device: freshDevice(),
    learningLogs: [],
    topicAttempts: [],
    examAttempts: [],
    quizAttempts: [],
    flashcards: { answered: 0, highScore: 0, sessions: [] },
  };
}

function readLocalState(): AppState {
  const base = freshState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      version: 1,
      profile: parsed.profile && typeof parsed.profile.username === 'string' ? (parsed.profile as Profile) : null,
      device: {
        ...base.device,
        fingerprint: typeof parsed.device?.fingerprint === 'string' ? parsed.device.fingerprint : null,
        ipHash: typeof parsed.device?.ipHash === 'string' ? parsed.device.ipHash : null,
        syncState: 'local',
        lastSyncedAt: typeof parsed.device?.lastSyncedAt === 'string' ? parsed.device.lastSyncedAt : null,
      },
      learningLogs: Array.isArray(parsed.learningLogs) ? parsed.learningLogs : [],
      topicAttempts: Array.isArray(parsed.topicAttempts) ? parsed.topicAttempts : [],
      examAttempts: Array.isArray(parsed.examAttempts) ? parsed.examAttempts : [],
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      quizPromptDate: typeof parsed.quizPromptDate === 'string' ? parsed.quizPromptDate : undefined,
      flashcards: {
        answered: Number.isFinite(Number(parsed.flashcards?.answered)) ? Math.max(0, Math.floor(Number(parsed.flashcards?.answered))) : 0,
        highScore: Number.isFinite(Number(parsed.flashcards?.highScore)) ? Math.max(0, Math.floor(Number(parsed.flashcards?.highScore))) : 0,
        sessions: Array.isArray(parsed.flashcards?.sessions)
          ? parsed.flashcards.sessions
              .filter((session): session is FlashcardSession =>
                Boolean(session && typeof session.id === 'string' && typeof session.createdAt === 'string'),
              )
              .slice(-50)
          : [],
      },
    };
  } catch {
    return base;
  }
}

function persist(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Could not save local progress. Storage may be full.', error);
  }
}

function mergeById<T extends { id: string; createdAt: string }>(local: T[], remote: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of remote) map.set(item.id, item);
  for (const item of local) map.set(item.id, item);
  return [...map.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

function mergeCloud(local: AppState, cloud: CloudSnapshot): AppState {
  return {
    ...local,
    profile: local.profile ?? cloud.profile,
    learningLogs: mergeById(local.learningLogs, cloud.learningLogs).slice(-250),
    topicAttempts: mergeById(local.topicAttempts, cloud.topicAttempts).slice(-200),
    examAttempts: mergeById(local.examAttempts, cloud.examAttempts).slice(-30),
    quizAttempts: mergeById(local.quizAttempts, cloud.quizAttempts).slice(-120),
  };
}

export interface ProfileInput {
  username: string;
  avatar: AvatarId;
  subjects: SubjectSelection;
}

export interface LearningLogInput {
  subject: SubjectId;
  topic: string;
  learned: string;
  confidence: LearningLog['confidence'];
}

interface AppContextValue {
  state: AppState;
  createProfile: (input: ProfileInput) => void;
  updateProfile: (input: ProfileInput) => void;
  addLearningLog: (input: LearningLogInput) => LearningLog;
  recordTopicAttempt: (input: {
    logId: string;
    subject: SubjectId;
    topic: string;
    answers: AnswerRecord[];
    score: number;
  }) => TopicAttempt;
  recordExamAttempt: (subjects: SubjectSelection, answers: AnswerRecord[], durationSeconds: number) => ExamAttempt;
  recordQuizAttempt: (answers: AnswerRecord[]) => DailyQuizAttempt;
  recordFlashcardSession: (input: {
    subjects: SubjectId[];
    label: string;
    score: number;
    answered: number;
    durationSeconds: number;
  }) => FlashcardSession;
  markQuizPrompted: (date: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => readLocalState());
  const stateRef = useRef(state);
  const syncTimer = useRef<number | null>(null);

  const applyState = useCallback((next: AppState) => {
    stateRef.current = next;
    setState(next);
    persist(next);
  }, []);

  const updateDevice = useCallback(
    (patch: Partial<DeviceProfile>) => {
      const current = stateRef.current;
      applyState({ ...current, device: { ...current.device, ...patch } });
    },
    [applyState],
  );

  const scheduleSync = useCallback(() => {
    if (!isSupabaseConfigured) return;
    updateDevice({ syncState: 'syncing' });
    if (syncTimer.current) window.clearTimeout(syncTimer.current);
    syncTimer.current = window.setTimeout(async () => {
      try {
        await pushStateToCloud(stateRef.current);
        updateDevice({ syncState: 'synced', lastSyncedAt: new Date().toISOString() });
      } catch (error) {
        console.warn('Cloud sync failed. Progress is still safe on this device.', error);
        updateDevice({ syncState: 'error' });
      }
    }, 600);
  }, [updateDevice]);

  const commit = useCallback(
    (updater: (previous: AppState) => AppState) => {
      applyState(updater(stateRef.current));
      scheduleSync();
    },
    [applyState, scheduleSync],
  );

  // Fingerprint, hashed IP and optional cloud restore.
  useEffect(() => {
    let cancelled = false;
    const hydrate = async () => {
      const [fingerprint, ipHash] = await Promise.all([computeFingerprint(), computeHashedIp()]);
      if (cancelled) return;
      updateDevice({ fingerprint, ipHash: ipHash ?? stateRef.current.device.ipHash });

      if (!isSupabaseConfigured) return;
      try {
        const cloud = await pullStateFromCloud(stateRef.current.device.key);
        if (cancelled) return;
        if (cloud) {
          const merged = mergeCloud(stateRef.current, cloud);
          applyState(merged);
          updateDevice({ syncState: 'synced', lastSyncedAt: new Date().toISOString() });
          scheduleSync();
        } else if (stateRef.current.profile) {
          scheduleSync();
        }
      } catch (error) {
        console.warn('Could not load cloud progress. Using local progress.', error);
        if (!cancelled) updateDevice({ syncState: 'error' });
      }
    };
    void hydrate();
    return () => {
      cancelled = true;
      if (syncTimer.current) window.clearTimeout(syncTimer.current);
    };
  }, [applyState, scheduleSync, updateDevice]);

  const createProfile = useCallback(
    (input: ProfileInput) => {
      const now = new Date().toISOString();
      commit((previous) => ({
        ...previous,
        profile: {
          username: input.username.trim(),
          avatar: input.avatar,
          subjects: input.subjects,
          createdAt: now,
          updatedAt: now,
        },
      }));
    },
    [commit],
  );

  const updateProfile = useCallback(
    (input: ProfileInput) => {
      commit((previous) => {
        if (!previous.profile) return previous;
        return {
          ...previous,
          profile: {
            ...previous.profile,
            username: input.username.trim(),
            avatar: input.avatar,
            subjects: input.subjects,
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    [commit],
  );

  const addLearningLog = useCallback(
    (input: LearningLogInput): LearningLog => {
      const log: LearningLog = {
        id: newId(),
        date: dayKey(),
        subject: input.subject,
        topic: input.topic,
        learned: input.learned.trim(),
        confidence: input.confidence,
        createdAt: new Date().toISOString(),
      };
      commit((previous) => ({
        ...previous,
        learningLogs: [...previous.learningLogs, log].slice(-250),
      }));
      return log;
    },
    [commit],
  );

  const recordTopicAttempt = useCallback(
    (input: { logId: string; subject: SubjectId; topic: string; answers: AnswerRecord[]; score: number }): TopicAttempt => {
      const attempt: TopicAttempt = {
        id: newId(),
        logId: input.logId,
        date: dayKey(),
        subject: input.subject,
        topic: input.topic,
        score: input.score,
        total: input.answers.length,
        answers: input.answers,
        createdAt: new Date().toISOString(),
      };
      commit((previous) => ({
        ...previous,
        topicAttempts: [...previous.topicAttempts, attempt].slice(-200),
      }));
      return attempt;
    },
    [commit],
  );

  const recordExamAttempt = useCallback(
    (subjects: SubjectSelection, answers: AnswerRecord[], durationSeconds: number): ExamAttempt => {
      const perSubject: SubjectScore[] = subjects.map((subject) => {
        const relevant = answers.filter((answer) => QUESTION_MAP.get(answer.questionId)?.subject === subject);
        const correct = relevant.filter((answer) => answer.correct).length;
        const total = relevant.length;
        return { subject, correct, total, scaled: total > 0 ? Math.round((correct / total) * 100) : 0 };
      });
      const correct = answers.filter((answer) => answer.correct).length;
      const attempt: ExamAttempt = {
        id: newId(),
        date: dayKey(),
        subjects,
        answers,
        rawScore: correct,
        total: answers.length,
        scaledScore: perSubject.reduce((sum, item) => sum + item.scaled, 0),
        perSubject,
        durationSeconds: Math.max(0, Math.round(durationSeconds)),
        createdAt: new Date().toISOString(),
      };
      commit((previous) => ({
        ...previous,
        examAttempts: [...previous.examAttempts, attempt].slice(-30),
      }));
      return attempt;
    },
    [commit],
  );

  const recordQuizAttempt = useCallback(
    (answers: AnswerRecord[]): DailyQuizAttempt => {
      const attempt: DailyQuizAttempt = {
        id: newId(),
        date: dayKey(),
        answers,
        score: answers.filter((answer) => answer.correct).length,
        total: answers.length,
        createdAt: new Date().toISOString(),
      };
      commit((previous) => ({
        ...previous,
        quizAttempts: [...previous.quizAttempts, attempt].slice(-120),
      }));
      return attempt;
    },
    [commit],
  );

  const recordFlashcardSession = useCallback(
    (input: {
      subjects: SubjectId[];
      label: string;
      score: number;
      answered: number;
      durationSeconds: number;
    }): FlashcardSession => {
      const session: FlashcardSession = {
        id: newId(),
        date: dayKey(),
        subjects: input.subjects,
        label: input.label,
        score: Math.max(0, Math.floor(input.score)),
        answered: Math.max(0, Math.floor(input.answered)),
        durationSeconds: Math.max(0, Math.round(input.durationSeconds)),
        createdAt: new Date().toISOString(),
      };
      commit((previous) => ({
        ...previous,
        flashcards: {
          answered: previous.flashcards.answered + session.answered,
          highScore: Math.max(previous.flashcards.highScore, session.score),
          sessions: [...previous.flashcards.sessions, session].slice(-50),
        },
      }));
      return session;
    },
    [commit],
  );

  const markQuizPrompted = useCallback(
    (date: string) => {
      if (stateRef.current.quizPromptDate === date) return;
      applyState({ ...stateRef.current, quizPromptDate: date });
    },
    [applyState],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      createProfile,
      updateProfile,
      addLearningLog,
      recordTopicAttempt,
      recordExamAttempt,
      recordQuizAttempt,
      recordFlashcardSession,
      markQuizPrompted,
    }),
    [
      state,
      createProfile,
      updateProfile,
      addLearningLog,
      recordTopicAttempt,
      recordExamAttempt,
      recordQuizAttempt,
      recordFlashcardSession,
      markQuizPrompted,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
