import type {
  AnswerRecord,
  AvatarId,
  DailyQuizAttempt,
  ExamAttempt,
  FlashcardSession,
  FlashcardStats,
  LearningLog,
  Profile,
  SubjectId,
  SubjectSelection,
  SubjectScore,
  Theme,
  TopicAttempt,
} from '../types';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

export interface CloudSnapshot {
  profile: Profile;
  learningLogs: LearningLog[];
  topicAttempts: TopicAttempt[];
  examAttempts: ExamAttempt[];
  quizAttempts: DailyQuizAttempt[];
  flashcards: FlashcardStats;
  quizPromptDate?: string;
}

export interface SignUpInput {
  username: string;
  pin: string;
  avatar: AvatarId;
  subjects: SubjectSelection;
}

export interface ActivityEventInput {
  id: string;
  type: string;
  summary: string;
  detail?: Record<string, unknown>;
  createdAt: string;
}

/** Usernames are case-insensitive. The database key is always lower case. */
export function accountKey(username: string): string {
  return username.trim().toLowerCase();
}

function requireClient() {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

export async function signUpAccount(input: SignUpInput): Promise<string> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('sign_up', {
    p_username: input.username,
    p_pin: input.pin,
    p_avatar: input.avatar,
    p_subjects: input.subjects,
  });
  if (error) throw new Error(error.message);
  if (typeof data !== 'string' || !data) throw new Error('Could not create your account. Try again.');
  return data;
}

export async function logInAccount(username: string, pin: string): Promise<string> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('log_in', {
    p_username: username,
    p_pin: pin,
  });
  if (error) throw new Error(error.message);
  if (typeof data !== 'string' || !data) throw new Error('Could not log in. Try again.');
  return data;
}

export async function logOutAccount(token: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.rpc('log_out', { p_token: token });
  if (error) throw new Error(error.message);
}

export async function updateCloudProfile(profile: Profile): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('profiles')
    .update({
      avatar: profile.avatar,
      subjects: profile.subjects,
      updated_at: profile.updatedAt,
    })
    .eq('username_key', accountKey(profile.username));
  if (error) throw new Error(error.message);
}

export async function saveProfileTheme(usernameKey: string, theme: Theme): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('profiles')
    .update({ theme, updated_at: new Date().toISOString() })
    .eq('username_key', usernameKey);
  if (error) throw new Error(error.message);
}

export async function saveInstallPromptDismissed(usernameKey: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('profiles')
    .update({ install_prompt_dismissed: true, updated_at: new Date().toISOString() })
    .eq('username_key', usernameKey);
  if (error) throw new Error(error.message);
}

export async function insertActivityEvent(usernameKey: string, event: ActivityEventInput): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('activity_events').insert({
    id: event.id,
    username_key: usernameKey,
    event_type: event.type,
    summary: event.summary,
    detail: event.detail ?? {},
    created_at: event.createdAt,
  });
  if (error) throw new Error(error.message);
}

export async function saveQuizPromptDate(usernameKey: string, date: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('profiles').update({ quiz_prompt_date: date }).eq('username_key', usernameKey);
  if (error) throw new Error(error.message);
}

export async function insertLearningLog(log: LearningLog, usernameKey: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('learning_logs').insert({
    id: log.id,
    username_key: usernameKey,
    log_date: log.date,
    subject: log.subject,
    topic: log.topic,
    learned: log.learned,
    confidence: log.confidence,
    created_at: log.createdAt,
  });
  if (error) throw new Error(error.message);
}

export async function insertTopicAttempt(attempt: TopicAttempt, usernameKey: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('topic_attempts').insert({
    id: attempt.id,
    username_key: usernameKey,
    attempt_date: attempt.date,
    log_id: attempt.logId ?? null,
    subject: attempt.subject,
    topic: attempt.topic,
    score: attempt.score,
    total: attempt.total,
    answers: attempt.answers,
    created_at: attempt.createdAt,
  });
  if (error) throw new Error(error.message);
}

export async function insertExamAttempt(attempt: ExamAttempt, usernameKey: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('exam_attempts').insert({
    id: attempt.id,
    username_key: usernameKey,
    attempt_date: attempt.date,
    subjects: attempt.subjects,
    answers: attempt.answers,
    raw_score: attempt.rawScore,
    total: attempt.total,
    scaled_score: attempt.scaledScore,
    per_subject: attempt.perSubject,
    duration_seconds: attempt.durationSeconds,
    created_at: attempt.createdAt,
  });
  if (error) throw new Error(error.message);
}

export async function insertQuizAttempt(attempt: DailyQuizAttempt, usernameKey: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('daily_quiz_attempts').insert({
    id: attempt.id,
    username_key: usernameKey,
    attempt_date: attempt.date,
    answers: attempt.answers,
    score: attempt.score,
    total: attempt.total,
    created_at: attempt.createdAt,
  });
  if (error) throw new Error(error.message);
}

export async function insertFlashcardSession(
  session: FlashcardSession,
  usernameKey: string,
  stats: FlashcardStats,
): Promise<void> {
  const supabase = requireClient();
  const { error: sessionError } = await supabase.from('flashcard_sessions').insert({
    id: session.id,
    username_key: usernameKey,
    session_date: session.date,
    subjects: session.subjects,
    label: session.label,
    score: session.score,
    answered: session.answered,
    duration_seconds: session.durationSeconds,
    created_at: session.createdAt,
  });
  if (sessionError) throw new Error(sessionError.message);

  const { error: statsError } = await supabase
    .from('profiles')
    .update({
      flashcards_answered: stats.answered,
      flashcards_high_score: stats.highScore,
      updated_at: new Date().toISOString(),
    })
    .eq('username_key', usernameKey);

  if (statsError) {
    await supabase.from('flashcard_sessions').delete().eq('id', session.id).eq('username_key', usernameKey);
    throw new Error(statsError.message);
  }
}

function rowToProfile(row: Row): Profile {
  const theme: Theme | null = row.theme === 'light' || row.theme === 'dark' ? row.theme : null;
  return {
    username: String(row.username),
    avatar: row.avatar as AvatarId,
    subjects: row.subjects as SubjectSelection,
    role: row.role === 'admin' ? 'admin' : 'learner',
    theme,
    installPromptDismissed: Boolean(row.install_prompt_dismissed),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at ?? row.created_at),
  };
}

function asAnswers(value: unknown): AnswerRecord[] {
  return Array.isArray(value) ? (value as AnswerRecord[]) : [];
}

function rowToFlashcardSession(row: Row): FlashcardSession {
  return {
    id: String(row.id),
    date: String(row.session_date),
    subjects: (Array.isArray(row.subjects) ? row.subjects : []) as SubjectId[],
    label: String(row.label),
    score: Number(row.score),
    answered: Number(row.answered),
    durationSeconds: Number(row.duration_seconds),
    createdAt: String(row.created_at),
  };
}

export async function pullStateFromCloud(username: string): Promise<CloudSnapshot | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const usernameKey = accountKey(username);

  const baseProfileColumns =
    'username_key, username, avatar, subjects, theme, install_prompt_dismissed, quiz_prompt_date, flashcards_answered, flashcards_high_score, created_at, updated_at';
  const primary = await supabase
    .from('profiles')
    .select(`role, ${baseProfileColumns}`)
    .eq('username_key', usernameKey)
    .maybeSingle();
  let profileRow: Row | null = (primary.data as Row | null) ?? null;
  let profileError = primary.error;
  if (profileError && (profileError.code === '42703' || /role/i.test(profileError.message))) {
    // Keep the app usable until the updated schema adds the role column.
    const fallback = await supabase
      .from('profiles')
      .select(baseProfileColumns)
      .eq('username_key', usernameKey)
      .maybeSingle();
    profileRow = (fallback.data as Row | null) ?? null;
    profileError = fallback.error;
  }
  if (profileError) throw new Error(profileError.message);
  if (!profileRow) return null;

  const [logsRes, topicRes, examRes, quizRes, flashRes] = await Promise.all([
    supabase
      .from('learning_logs')
      .select('*')
      .eq('username_key', usernameKey)
      .order('created_at', { ascending: false })
      .limit(250),
    supabase
      .from('topic_attempts')
      .select('*')
      .eq('username_key', usernameKey)
      .order('created_at', { ascending: false })
      .limit(200),
    supabase
      .from('exam_attempts')
      .select('*')
      .eq('username_key', usernameKey)
      .order('created_at', { ascending: false })
      .limit(30),
    supabase
      .from('daily_quiz_attempts')
      .select('*')
      .eq('username_key', usernameKey)
      .order('created_at', { ascending: false })
      .limit(120),
    supabase
      .from('flashcard_sessions')
      .select('*')
      .eq('username_key', usernameKey)
      .order('created_at', { ascending: false })
      .limit(50),
  ]);
  for (const result of [logsRes, topicRes, examRes, quizRes, flashRes]) {
    if (result.error) throw new Error(result.error.message);
  }

  const sessions = (flashRes.data ?? []).map((row: Row) => rowToFlashcardSession(row)).reverse();
  const computedAnswered = sessions.reduce((sum, session) => sum + session.answered, 0);
  const computedHighScore = sessions.reduce((best, session) => Math.max(best, session.score), 0);

  return {
    profile: rowToProfile(profileRow),
    learningLogs: (logsRes.data ?? [])
      .map((row: Row) => ({
        id: String(row.id),
        date: String(row.log_date),
        subject: row.subject,
        topic: String(row.topic),
        learned: String(row.learned),
        confidence: row.confidence,
        createdAt: String(row.created_at),
      }))
      .reverse(),
    topicAttempts: (topicRes.data ?? [])
      .map((row: Row) => ({
        id: String(row.id),
        logId: row.log_id ? String(row.log_id) : undefined,
        date: String(row.attempt_date),
        subject: row.subject,
        topic: String(row.topic),
        score: Number(row.score),
        total: Number(row.total),
        answers: asAnswers(row.answers),
        createdAt: String(row.created_at),
      }))
      .reverse(),
    examAttempts: (examRes.data ?? [])
      .map((row: Row) => {
        const attemptSubjects = (Array.isArray(row.subjects) ? row.subjects : []) as SubjectId[];
        const perSubject = (Array.isArray(row.per_subject) ? row.per_subject : []) as SubjectScore[];
        const single =
          perSubject.length === 1 || attemptSubjects.length === 1;
        return {
          id: String(row.id),
          date: String(row.attempt_date),
          mode: single ? ('single' as const) : ('full' as const),
          subjects: single && perSubject.length > 0 ? [perSubject[0].subject] : attemptSubjects,
          answers: asAnswers(row.answers),
          rawScore: Number(row.raw_score),
          total: Number(row.total),
          scaledScore: Number(row.scaled_score),
          perSubject,
          durationSeconds: Number(row.duration_seconds),
          createdAt: String(row.created_at),
        };
      })
      .reverse(),
    quizAttempts: (quizRes.data ?? [])
      .map((row: Row) => ({
        id: String(row.id),
        date: String(row.attempt_date),
        answers: asAnswers(row.answers),
        score: Number(row.score),
        total: Number(row.total),
        createdAt: String(row.created_at),
      }))
      .reverse(),
    flashcards: {
      answered: Math.max(Number(profileRow.flashcards_answered ?? 0), computedAnswered),
      highScore: Math.max(Number(profileRow.flashcards_high_score ?? 0), computedHighScore),
      sessions,
    },
    quizPromptDate:
      typeof profileRow.quiz_prompt_date === 'string' ? profileRow.quiz_prompt_date.slice(0, 10) : undefined,
  };
}
