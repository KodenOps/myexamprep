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
  ExamAttempt,
  ExamMode,
  FlashcardSession,
  FlashcardStats,
  LearningLog,
  Profile,
  SubjectId,
  SubjectScore,
  SubjectSelection,
  SyncStatus,
  Theme,
  TopicAttempt,
} from '../types';
import { QUESTION_MAP } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { dayKey } from '../lib/date';
import { getSession, setSession } from '../lib/session';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  accountKey,
  insertActivityEvent,
  insertExamAttempt,
  insertFlashcardSession,
  insertLearningLog,
  insertQuizAttempt,
  insertTopicAttempt,
  logInAccount,
  logOutAccount,
  pullStateFromCloud,
  saveInstallPromptDismissed,
  saveProfileTheme,
  saveQuizPromptDate,
  signUpAccount,
  updateCloudProfile,
  type CloudSnapshot,
} from '../lib/sync';

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function freshState(): AppState {
  return {
    version: 1,
    profile: null,
    sync: { state: 'synced', lastSyncedAt: null },
    learningLogs: [],
    topicAttempts: [],
    examAttempts: [],
    quizAttempts: [],
    flashcards: { answered: 0, highScore: 0, sessions: [] },
  };
}

export interface SignUpInput {
  username: string;
  pin: string;
  avatar: AvatarId;
  subjects: SubjectSelection;
}

export interface ProfileInput {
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
  signUp: (input: SignUpInput) => Promise<void>;
  logIn: (username: string, pin: string) => Promise<void>;
  logOut: () => Promise<void>;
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
  recordExamAttempt: (
    mode: ExamMode,
    subjects: SubjectId[],
    answers: AnswerRecord[],
    durationSeconds: number,
  ) => Promise<ExamAttempt>;
  recordQuizAttempt: (answers: AnswerRecord[]) => Promise<DailyQuizAttempt>;
  recordFlashcardSession: (input: {
    subjects: SubjectId[];
    label: string;
    score: number;
    answered: number;
    durationSeconds: number;
  }) => Promise<FlashcardSession>;
  markQuizPrompted: (date: string) => Promise<void>;
  trackEvent: (type: string, summary: string, detail?: Record<string, unknown>) => Promise<void>;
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

  const applyCloud = useCallback(
    (cloud: CloudSnapshot) => {
      applyState({
        version: 1,
        profile: cloud.profile,
        sync: { state: 'synced', lastSyncedAt: new Date().toISOString() },
        learningLogs: cloud.learningLogs,
        topicAttempts: cloud.topicAttempts,
        examAttempts: cloud.examAttempts,
        quizAttempts: cloud.quizAttempts,
        quizPromptDate: cloud.quizPromptDate,
        flashcards: cloud.flashcards,
      });
    },
    [applyState],
  );

  const setSync = useCallback(
    (patch: Partial<SyncStatus>) => {
      const current = stateRef.current;
      applyState({ ...current, sync: { ...current.sync, ...patch } });
    },
    [applyState],
  );

  const runWrite = useCallback(
    async <T,>(write: () => Promise<T>): Promise<T> => {
      setSync({ state: 'syncing' });
      try {
        const result = await write();
        setSync({ state: 'synced', lastSyncedAt: new Date().toISOString() });
        return result;
      } catch (error) {
        setSync({ state: 'error' });
        console.warn('Database write failed.', error);
        throw new Error(WRITE_ERROR);
      }
    },
    [setSync],
  );

  const currentKey = useCallback((): string => {
    const profile = stateRef.current.profile;
    if (!profile) throw new Error('You are logged out. Log in and try again.');
    return accountKey(profile.username);
  }, []);

  const trackEvent = useCallback(
    async (type: string, summary: string, detail: Record<string, unknown> = {}) => {
      const profile = stateRef.current.profile;
      if (!profile) return;
      try {
        await insertActivityEvent(accountKey(profile.username), {
          id: newId(),
          type,
          summary: summary.slice(0, 500),
          detail,
          createdAt: new Date().toISOString(),
        });
      } catch (error) {
        // Activity history is helpful, but it must never block the learner's action.
        console.warn('Could not save activity event.', error);
      }
    },
    [],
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

    const session = getSession();
    if (!session) {
      applyState(freshState());
      setStatus('ready');
      return;
    }

    try {
      const cloud = await pullStateFromCloud(session.username);
      if (!cloud) {
        // The session token expired or the account no longer exists.
        setSession(null);
        applyState(freshState());
        setStatus('ready');
        return;
      }
      applyCloud(cloud);
      setStatus('ready');
    } catch (error) {
      console.warn('Could not load user data from Supabase.', error);
      setLoadError('Could not load your progress from the database. Check your connection and try again.');
      setStatus('error');
    }
  }, [applyCloud, applyState]);

  useEffect(() => {
    void load();
  }, [load]);

  const reload = useCallback(() => {
    void load();
  }, [load]);

  const signUp = useCallback(
    async (input: SignUpInput) => {
      const username = input.username.trim();
      const token = await signUpAccount({
        username,
        pin: input.pin,
        avatar: input.avatar,
        subjects: input.subjects,
      });
      setSession({ token, username });
      try {
        const cloud = await pullStateFromCloud(username);
        if (!cloud) throw new Error('Missing profile.');
        applyCloud(cloud);
      } catch (error) {
        setSession(null);
        console.warn('Could not load the new account.', error);
        throw new Error('Your account was created. Log in to continue.');
      }
      setStatus('ready');
    },
    [applyCloud],
  );

  const logIn = useCallback(
    async (usernameInput: string, pin: string) => {
      const username = usernameInput.trim();
      const token = await logInAccount(username, pin);
      setSession({ token, username });
      try {
        const cloud = await pullStateFromCloud(username);
        if (!cloud) throw new Error('Missing profile.');
        applyCloud(cloud);
      } catch (error) {
        setSession(null);
        console.warn('Could not load the account.', error);
        throw new Error('Could not load your profile. Check your connection and try again.');
      }
      setStatus('ready');
    },
    [applyCloud],
  );

  const logOut = useCallback(async () => {
    const session = getSession();
    if (session) {
      try {
        await logOutAccount(session.token);
      } catch (error) {
        console.warn('Could not end the session on the database.', error);
      }
    }
    setSession(null);
    applyState(freshState());
    setStatus('ready');
  }, [applyState]);

  const updateProfile = useCallback(
    async (input: ProfileInput) => {
      const previous = stateRef.current.profile;
      if (!previous) return;
      const updatedAt = new Date().toISOString();
      const fields = {
        avatar: input.avatar,
        subjects: input.subjects,
        updatedAt,
      };
      const nextProfile: Profile = { ...previous, ...fields };
      await runWrite(() => updateCloudProfile(nextProfile));
      const current = stateRef.current;
      if (!current.profile) return;
      applyState({ ...current, profile: { ...current.profile, ...fields } });
      void trackEvent(
        'profile_updated',
        `Updated subjects: ${input.subjects.map((subject) => SUBJECTS[subject].shortName).join(', ')}`,
        { avatar: input.avatar, subjects: input.subjects },
      );
    },
    [applyState, runWrite, trackEvent],
  );

  const updateTheme = useCallback(
    async (theme: Theme) => {
      if (!stateRef.current.profile) return;
      await runWrite(() => saveProfileTheme(currentKey(), theme));
      const current = stateRef.current;
      if (!current.profile) return;
      applyState({ ...current, profile: { ...current.profile, theme } });
      void trackEvent('theme_changed', `Switched to ${theme} mode`, { theme });
    },
    [applyState, currentKey, runWrite, trackEvent],
  );

  const dismissInstallPrompt = useCallback(async () => {
    if (!stateRef.current.profile || stateRef.current.profile.installPromptDismissed) return;
    await runWrite(() => saveInstallPromptDismissed(currentKey()));
    const current = stateRef.current;
    if (!current.profile) return;
    applyState({ ...current, profile: { ...current.profile, installPromptDismissed: true } });
    void trackEvent('install_prompt_dismissed', 'Dismissed the install app prompt');
  }, [applyState, currentKey, runWrite, trackEvent]);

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
      await runWrite(() => insertLearningLog(log, currentKey()));
      const current = stateRef.current;
      applyState({ ...current, learningLogs: [...current.learningLogs, log].slice(-250) });
      void trackEvent('learning_log', `Logged ${SUBJECTS[input.subject].name}: ${input.topic}`, {
        subject: input.subject,
        topic: input.topic,
        confidence: input.confidence,
      });
      return log;
    },
    [applyState, currentKey, runWrite, trackEvent],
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
      await runWrite(() => insertTopicAttempt(attempt, currentKey()));
      const current = stateRef.current;
      applyState({ ...current, topicAttempts: [...current.topicAttempts, attempt].slice(-200) });
      void trackEvent('topic_attempt', `${SUBJECTS[input.subject].name}: ${input.topic} check ${input.score}/${input.answers.length}`, {
        subject: input.subject,
        topic: input.topic,
        score: input.score,
        total: input.answers.length,
      });
      return attempt;
    },
    [applyState, currentKey, runWrite, trackEvent],
  );

  const recordExamAttempt = useCallback(
    async (
      mode: ExamMode,
      subjects: SubjectId[],
      answers: AnswerRecord[],
      durationSeconds: number,
    ): Promise<ExamAttempt> => {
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
        mode,
        subjects,
        answers,
        rawScore: correct,
        total: answers.length,
        scaledScore:
          mode === 'single'
            ? (perSubject[0]?.scaled ?? 0)
            : perSubject.reduce((sum, item) => sum + item.scaled, 0),
        perSubject,
        durationSeconds: Math.max(0, Math.round(durationSeconds)),
        createdAt: new Date().toISOString(),
      };
      await runWrite(() => insertExamAttempt(attempt, currentKey()));
      const current = stateRef.current;
      applyState({ ...current, examAttempts: [...current.examAttempts, attempt].slice(-30) });
      void trackEvent(
        'exam_attempt',
        mode === 'full'
          ? `Full exam: ${attempt.scaledScore}/400`
          : `${SUBJECTS[subjects[0]].name} exam: ${attempt.scaledScore}/100`,
        { mode, subjects, scaledScore: attempt.scaledScore, rawScore: attempt.rawScore, total: attempt.total },
      );
      return attempt;
    },
    [applyState, currentKey, runWrite, trackEvent],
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
      await runWrite(() => insertQuizAttempt(attempt, currentKey()));
      const current = stateRef.current;
      applyState({ ...current, quizAttempts: [...current.quizAttempts, attempt].slice(-120) });
      void trackEvent('daily_quiz', `Daily Spark: ${attempt.score}/${attempt.total}`, {
        score: attempt.score,
        total: attempt.total,
      });
      return attempt;
    },
    [applyState, currentKey, runWrite, trackEvent],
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
      await runWrite(() => insertFlashcardSession(session, currentKey(), nextStats));
      const current = stateRef.current;
      applyState({
        ...current,
        flashcards: {
          answered: Math.max(current.flashcards.answered, nextStats.answered),
          highScore: Math.max(current.flashcards.highScore, nextStats.highScore),
          sessions: [...current.flashcards.sessions, session].slice(-50),
        },
      });
      void trackEvent('flashcard_session', `Flashcards (${input.label}): ${session.score}/${session.answered}`, {
        label: input.label,
        subjects: input.subjects,
        score: session.score,
        answered: session.answered,
        durationSeconds: session.durationSeconds,
      });
      return session;
    },
    [applyState, currentKey, runWrite, trackEvent],
  );

  const markQuizPrompted = useCallback(
    async (date: string) => {
      if (stateRef.current.quizPromptDate === date) return;
      if (!stateRef.current.profile) return;
      await runWrite(() => saveQuizPromptDate(currentKey(), date));
      applyState({ ...stateRef.current, quizPromptDate: date });
    },
    [applyState, currentKey, runWrite],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      status,
      loadError,
      reload,
      signUp,
      logIn,
      logOut,
      updateProfile,
      updateTheme,
      dismissInstallPrompt,
      addLearningLog,
      recordTopicAttempt,
      recordExamAttempt,
      recordQuizAttempt,
      recordFlashcardSession,
      markQuizPrompted,
      trackEvent,
    }),
    [
      state,
      status,
      loadError,
      reload,
      signUp,
      logIn,
      logOut,
      updateProfile,
      updateTheme,
      dismissInstallPrompt,
      addLearningLog,
      recordTopicAttempt,
      recordExamAttempt,
      recordQuizAttempt,
      recordFlashcardSession,
      markQuizPrompted,
      trackEvent,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
