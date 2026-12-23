import type {
  AnswerRecord,
  AvatarId,
  DailyQuizAttempt,
  DeviceProfile,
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

function requireClient() {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

export async function createCloudProfile(profile: Profile, device: DeviceProfile): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('profiles').insert({
    device_key: device.key,
    fingerprint: device.fingerprint,
    ip_hash: device.ipHash,
    username: profile.username,
    avatar: profile.avatar,
    subjects: profile.subjects,
    theme: profile.theme,
    install_prompt_dismissed: profile.installPromptDismissed,
    created_at: profile.createdAt,
    updated_at: profile.updatedAt,
  });
  if (error) throw new Error(error.message);
}

export async function updateCloudProfile(profile: Profile, device: DeviceProfile): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('profiles')
    .update({
      username: profile.username,
      avatar: profile.avatar,
      subjects: profile.subjects,
      fingerprint: device.fingerprint,
      ip_hash: device.ipHash,
      updated_at: profile.updatedAt,
    })
    .eq('device_key', device.key);
  if (error) throw new Error(error.message);
}

export async function saveProfileTheme(deviceKey: string, theme: Theme): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('profiles')
    .update({ theme, updated_at: new Date().toISOString() })
    .eq('device_key', deviceKey);
  if (error) throw new Error(error.message);
}

export async function saveInstallPromptDismissed(deviceKey: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('profiles')
    .update({ install_prompt_dismissed: true, updated_at: new Date().toISOString() })
    .eq('device_key', deviceKey);
  if (error) throw new Error(error.message);
}

export async function saveQuizPromptDate(deviceKey: string, date: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('profiles').update({ quiz_prompt_date: date }).eq('device_key', deviceKey);
  if (error) throw new Error(error.message);
}

export async function insertLearningLog(log: LearningLog, deviceKey: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('learning_logs').insert({
    id: log.id,
    device_key: deviceKey,
    log_date: log.date,
    subject: log.subject,
    topic: log.topic,
    learned: log.learned,
    confidence: log.confidence,
    created_at: log.createdAt,
  });
  if (error) throw new Error(error.message);
}

export async function insertTopicAttempt(attempt: TopicAttempt, deviceKey: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('topic_attempts').insert({
    id: attempt.id,
    device_key: deviceKey,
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

export async function insertExamAttempt(attempt: ExamAttempt, deviceKey: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('exam_attempts').insert({
    id: attempt.id,
    device_key: deviceKey,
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

export async function insertQuizAttempt(attempt: DailyQuizAttempt, deviceKey: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('daily_quiz_attempts').insert({
    id: attempt.id,
    device_key: deviceKey,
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
  deviceKey: string,
  stats: FlashcardStats,
): Promise<void> {
  const supabase = requireClient();
  const { error: sessionError } = await supabase.from('flashcard_sessions').insert({
    id: session.id,
    device_key: deviceKey,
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
    .eq('device_key', deviceKey);

  if (statsError) {
    await supabase.from('flashcard_sessions').delete().eq('id', session.id).eq('device_key', deviceKey);
    throw new Error(statsError.message);
  }
}

function rowToProfile(row: Row): Profile {
  const theme: Theme | null = row.theme === 'light' || row.theme === 'dark' ? row.theme : null;
  return {
    username: String(row.username),
    avatar: row.avatar as AvatarId,
    subjects: row.subjects as SubjectSelection,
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

export async function pullStateFromCloud(deviceKey: string): Promise<CloudSnapshot | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data: profileRow, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('device_key', deviceKey)
    .maybeSingle();
  if (profileError) throw new Error(profileError.message);
  if (!profileRow) return null;

  const [logsRes, topicRes, examRes, quizRes, flashRes] = await Promise.all([
    supabase.from('learning_logs').select('*').eq('device_key', deviceKey).order('created_at', { ascending: false }).limit(250),
    supabase.from('topic_attempts').select('*').eq('device_key', deviceKey).order('created_at', { ascending: false }).limit(200),
    supabase.from('exam_attempts').select('*').eq('device_key', deviceKey).order('created_at', { ascending: false }).limit(30),
    supabase.from('daily_quiz_attempts').select('*').eq('device_key', deviceKey).order('created_at', { ascending: false }).limit(120),
    supabase.from('flashcard_sessions').select('*').eq('device_key', deviceKey).order('created_at', { ascending: false }).limit(50),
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
      .map((row: Row) => ({
        id: String(row.id),
        date: String(row.attempt_date),
        subjects: row.subjects as SubjectSelection,
        answers: asAnswers(row.answers),
        rawScore: Number(row.raw_score),
        total: Number(row.total),
        scaledScore: Number(row.scaled_score),
        perSubject: (Array.isArray(row.per_subject) ? row.per_subject : []) as SubjectScore[],
        durationSeconds: Number(row.duration_seconds),
        createdAt: String(row.created_at),
      }))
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
    quizPromptDate: typeof profileRow.quiz_prompt_date === 'string' ? profileRow.quiz_prompt_date.slice(0, 10) : undefined,
  };
}
