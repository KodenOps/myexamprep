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
  FlashcardStats,
  LearningLog,
  Profile,
  SubjectId,
  SubjectScore,
  SubjectSelection,
  Theme,
  TopicAttempt,
} from '../types';
import { QUESTION_MAP } from '../data/questions';
import { dayKey } from '../lib/date';
import { computeFingerprint, computeHashedIp, getOrCreateDeviceKey } from '../lib/device';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  createCloudProfile,
  insertExamAttempt,
  insertFlashcardSession,
  insertLearningLog,
  insertQuizAttempt,
  insertTopicAttempt,
  pullStateFromCloud,
  saveInstallPromptDismissed,
  saveProfileTheme,
  saveQuizPromptDate,
  updateCloudProfile,
} from '../lib/sync';

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function freshDevice(): DeviceProfile {
  return {
    key: getOrCreateDeviceKey(),
    fingerprint: null,
    ipHash: null,
    syncState: 'syncing',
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

type AppStatus = 'loading' | 'ready' | 'error';

interface AppContextValue {
  state: AppState;
  status: AppStatus;
  loadError: string | null;
  reload: () => void;
  createProfile: (input: ProfileInput) => Promise<void>;
  updateProfile: (input: ProfileInput) => Promise<void>;
  updateTheme: (theme: Theme) => Promise<void>;
  dismissInstallPrompt: () => Promise<void>;
  addLearningLog: (input: LearningLogInput) => Promise<LearningLog>;
  recordTopicAttempt: (input: {
    logId: string;
    subject: SubjectId;
    topic: string;
    answers: AnswerRecord[];
    score: number;
  }) => Promise<TopicAttempt>;
  recordExamAttempt: (subjects: SubjectSelection, answers: AnswerRecord[], durationSeconds: number) => Promise<ExamAttempt>;
  recordQuizAttempt: (answers: AnswerRecord[]) => Promise<DailyQuizAttempt>;
  recordFlashcardSession: (input: {
    subjects: SubjectId[];
    label: string;
    score: number;
    answered: number;
    durationSeconds: number;
  }) => Promise<FlashcardSession>;
  markQuizPrompted: (date: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const WRITE_ERROR = 'Could not save to the database. Check your connection and try again.';

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => freshState());
  const stateRef = useRef(state);
  const [status, setStatus] = useState<AppStatus>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);

  const applyState = useCallback((next: AppState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const setDevice = useCallback(
    (patch: Partial<DeviceProfile>) => {
      const current = stateRef.current;
      applyState({ ...current, device: { ...current.device, ...patch } });
    },
    [applyState],
  );

  const runWrite = useCallback(
    async <T,>(write: () => Promise<T>): Promise<T> => {
      setDevice({ syncState: 'syncing' });
      try {
        const result = await write();
        setDevice({ syncState: 'synced', lastSyncedAt: new Date().toISOString() });
        return result;
      } catch (error) {
        setDevice({ syncState: 'error' });
        console.warn('Database write failed.', error);
        throw new Error(WRITE_ERROR);
      }
    },
    [setDevice],
  );

  const load = useCallback(async () => {
    setStatus('loading');
    setLoadError(null);

    if (!isSupabaseConfigured) {
      setLoadError(
        'The database is not set up. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the environment, then rebuild.',
      );
      setStatus('error');
      return;
    }

    try {
      const device = stateRef.current.device;
      const [fingerprint, ipHash] = await Promise.all([computeFingerprint(), computeHashedIp()]);
      const cloud = await pullStateFromCloud(device.key);
      const nextDevice: DeviceProfile = {
        ...device,
        fingerprint,
        ipHash: ipHash ?? device.ipHash,
        syncState: 'synced',
        lastSyncedAt: new Date().toISOString(),
      };

      if (cloud) {
        applyState({
          version: 1,
          profile: cloud.profile,
          device: nextDevice,
          learningLogs: cloud.learningLogs,
          topicAttempts: cloud.topicAttempts,
          examAttempts: cloud.examAttempts,
          quizAttempts: cloud.quizAttempts,
          quizPromptDate: cloud.quizPromptDate,
          flashcards: cloud.flashcards,
        });
      } else {
        applyState({ ...stateRef.current, device: nextDevice });
      }
      setStatus('ready');
    } catch (error) {
      console.warn('Could not load user data from Supabase.', error);
      setLoadError('Could not load your progress from the database. Check your connection and try again.');
      setStatus('error');
    }
  }, [applyState]);

  useEffect(() => {
    void load();
  }, [load]);

  const reload = useCallback(() => {
    void load();
  }, [load]);

  const createProfile = useCallback(
    async (input: ProfileInput) => {
      const now = new Date().toISOString();
      const profile: Profile = {
        username: input.username.trim(),
        avatar: input.avatar,
        subjects: input.subjects,
        theme: null,
        installPromptDismissed: false,
        createdAt: now,
        updatedAt: now,
      };
      await runWrite(() => createCloudProfile(profile, stateRef.current.device));
      applyState({ ...stateRef.current, profile });
    },
    [applyState, runWrite],
  );

  const updateProfile = useCallback(
    async (input: ProfileInput) => {
      const previous = stateRef.current.profile;
      if (!previous) return;
      const updatedAt = new Date().toISOString();
      const fields = {
        username: input.username.trim(),
        avatar: input.avatar,
        subjects: input.subjects,
        updatedAt,
      };
      const nextProfile: Profile = { ...previous, ...fields };
      await runWrite(() => updateCloudProfile(nextProfile, stateRef.current.device));
      const current = stateRef.current;
      if (!current.profile) return;
      applyState({ ...current, profile: { ...current.profile, ...fields } });
    },
    [applyState, runWrite],
  );

  const updateTheme = useCallback(
    async (theme: Theme) => {
      if (!stateRef.current.profile) return;
      await runWrite(() => saveProfileTheme(stateRef.current.device.key, theme));
      const current = stateRef.current;
      if (!current.profile) return;
      applyState({ ...current, profile: { ...current.profile, theme } });
    },
    [applyState, runWrite],
  );

  const dismissInstallPrompt = useCallback(async () => {
    if (!stateRef.current.profile || stateRef.current.profile.installPromptDismissed) return;
    await runWrite(() => saveInstallPromptDismissed(stateRef.current.device.key));
    const current = stateRef.current;
    if (!current.profile) return;
    applyState({ ...current, profile: { ...current.profile, installPromptDismissed: true } });
  }, [applyState, runWrite]);

  const addLearningLog = useCallback(
    async (input: LearningLogInput): Promise<LearningLog> => {
      const log: LearningLog = {
        id: newId(),
        date: dayKey(),
        subject: input.subject,
        topic: input.topic,
        learned: input.learned.trim(),
        confidence: input.confidence,
        createdAt: new Date().toISOString(),
      };
      await runWrite(() => insertLearningLog(log, stateRef.current.device.key));
      const current = stateRef.current;
      applyState({ ...current, learningLogs: [...current.learningLogs, log].slice(-250) });
      return log;
    },
    [applyState, runWrite],
  );

  const recordTopicAttempt = useCallback(
    async (input: {
      logId: string;
      subject: SubjectId;
      topic: string;
      answers: AnswerRecord[];
      score: number;
    }): Promise<TopicAttempt> => {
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
      await runWrite(() => insertTopicAttempt(attempt, stateRef.current.device.key));
      const current = stateRef.current;
      applyState({ ...current, topicAttempts: [...current.topicAttempts, attempt].slice(-200) });
      return attempt;
    },
    [applyState, runWrite],
  );

  const recordExamAttempt = useCallback(
    async (subjects: SubjectSelection, answers: AnswerRecord[], durationSeconds: number): Promise<ExamAttempt> => {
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
      await runWrite(() => insertExamAttempt(attempt, stateRef.current.device.key));
      const current = stateRef.current;
      applyState({ ...current, examAttempts: [...current.examAttempts, attempt].slice(-30) });
      return attempt;
    },
    [applyState, runWrite],
  );

  const recordQuizAttempt = useCallback(
    async (answers: AnswerRecord[]): Promise<DailyQuizAttempt> => {
      const attempt: DailyQuizAttempt = {
        id: newId(),
        date: dayKey(),
        answers,
        score: answers.filter((answer) => answer.correct).length,
        total: answers.length,
        createdAt: new Date().toISOString(),
      };
      await runWrite(() => insertQuizAttempt(attempt, stateRef.current.device.key));
      const current = stateRef.current;
      applyState({ ...current, quizAttempts: [...current.quizAttempts, attempt].slice(-120) });
      return attempt;
    },
    [applyState, runWrite],
  );

  const recordFlashcardSession = useCallback(
    async (input: {
      subjects: SubjectId[];
      label: string;
      score: number;
      answered: number;
      durationSeconds: number;
    }): Promise<FlashcardSession> => {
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
      const previousStats = stateRef.current.flashcards;
      const nextStats: FlashcardStats = {
        answered: previousStats.answered + session.answered,
        highScore: Math.max(previousStats.highScore, session.score),
        sessions: [...previousStats.sessions, session].slice(-50),
      };
      await runWrite(() => insertFlashcardSession(session, stateRef.current.device.key, nextStats));
      const current = stateRef.current;
      applyState({
        ...current,
        flashcards: {
          answered: Math.max(current.flashcards.answered, nextStats.answered),
          highScore: Math.max(current.flashcards.highScore, nextStats.highScore),
          sessions: [...current.flashcards.sessions, session].slice(-50),
        },
      });
      return session;
    },
    [applyState, runWrite],
  );

  const markQuizPrompted = useCallback(
    async (date: string) => {
      if (stateRef.current.quizPromptDate === date) return;
      if (!stateRef.current.profile) return;
      await runWrite(() => saveQuizPromptDate(stateRef.current.device.key, date));
      applyState({ ...stateRef.current, quizPromptDate: date });
    },
    [applyState, runWrite],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      status,
      loadError,
      reload,
      createProfile,
      updateProfile,
      updateTheme,
      dismissInstallPrompt,
      addLearningLog,
      recordTopicAttempt,
      recordExamAttempt,
      recordQuizAttempt,
      recordFlashcardSession,
      markQuizPrompted,
    }),
    [
      state,
      status,
      loadError,
      reload,
      createProfile,
      updateProfile,
      updateTheme,
      dismissInstallPrompt,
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
