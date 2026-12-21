import type {
  AnswerRecord,
  AppState,
  DailyQuizAttempt,
  ExamAttempt,
  LearningLog,
  Profile,
  SubjectSelection,
  SubjectScore,
  TopicAttempt,
  AvatarId,
} from '../types';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

export interface CloudSnapshot {
  profile: Profile | null;
  learningLogs: LearningLog[];
  topicAttempts: TopicAttempt[];
  examAttempts: ExamAttempt[];
  quizAttempts: DailyQuizAttempt[];
}

function profileToRow(profile: Profile, state: AppState): Row {
  return {
    device_key: state.device.key,
    fingerprint: state.device.fingerprint,
    ip_hash: state.device.ipHash,
    username: profile.username,
    avatar: profile.avatar,
    subjects: profile.subjects,
    created_at: profile.createdAt,
    updated_at: profile.updatedAt,
  };
}

const logToRow = (log: LearningLog, deviceKey: string): Row => ({
  id: log.id,
  device_key: deviceKey,
  log_date: log.date,
  subject: log.subject,
  topic: log.topic,
  learned: log.learned,
  confidence: log.confidence,
  created_at: log.createdAt,
});

const topicToRow = (attempt: TopicAttempt, deviceKey: string): Row => ({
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

const examToRow = (attempt: ExamAttempt, deviceKey: string): Row => ({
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

const quizToRow = (attempt: DailyQuizAttempt, deviceKey: string): Row => ({
  id: attempt.id,
  device_key: deviceKey,
  attempt_date: attempt.date,
  answers: attempt.answers,
  score: attempt.score,
  total: attempt.total,
  created_at: attempt.createdAt,
});

/** Push the full local snapshot. Small data set, so idempotent upserts keep everything easy to reason about. */
export async function pushStateToCloud(state: AppState): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || !state.profile) return;
  const deviceKey = state.device.key;

  const { error: profileError } = await supabase
    .from('profiles')
    .upsert(profileToRow(state.profile, state), { onConflict: 'device_key' });
  if (profileError) throw new Error(profileError.message);

  const writes: { table: string; rows: Row[] }[] = [
    { table: 'learning_logs', rows: state.learningLogs.map((log) => logToRow(log, deviceKey)) },
    { table: 'topic_attempts', rows: state.topicAttempts.map((attempt) => topicToRow(attempt, deviceKey)) },
    { table: 'exam_attempts', rows: state.examAttempts.map((attempt) => examToRow(attempt, deviceKey)) },
    { table: 'daily_quiz_attempts', rows: state.quizAttempts.map((attempt) => quizToRow(attempt, deviceKey)) },
  ];

  for (const write of writes) {
    if (write.rows.length === 0) continue;
    const { error } = await supabase.from(write.table).upsert(write.rows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }
}

function rowToProfile(row: Row): Profile {
  return {
    username: String(row.username),
    avatar: row.avatar as AvatarId,
    subjects: row.subjects as SubjectSelection,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at ?? row.created_at),
  };
}

function asAnswers(value: unknown): AnswerRecord[] {
  return Array.isArray(value) ? (value as AnswerRecord[]) : [];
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

  const [logsRes, topicRes, examRes, quizRes] = await Promise.all([
    supabase.from('learning_logs').select('*').eq('device_key', deviceKey).order('created_at', { ascending: true }).limit(500),
    supabase.from('topic_attempts').select('*').eq('device_key', deviceKey).order('created_at', { ascending: true }).limit(500),
    supabase.from('exam_attempts').select('*').eq('device_key', deviceKey).order('created_at', { ascending: true }).limit(100),
    supabase.from('daily_quiz_attempts').select('*').eq('device_key', deviceKey).order('created_at', { ascending: true }).limit(300),
  ]);
  for (const result of [logsRes, topicRes, examRes, quizRes]) {
    if (result.error) throw new Error(result.error.message);
  }

  return {
    profile: rowToProfile(profileRow),
    learningLogs: (logsRes.data ?? []).map((row: Row) => ({
      id: String(row.id),
      date: String(row.log_date),
      subject: row.subject,
      topic: String(row.topic),
      learned: String(row.learned),
      confidence: row.confidence,
      createdAt: String(row.created_at),
    })),
    topicAttempts: (topicRes.data ?? []).map((row: Row) => ({
      id: String(row.id),
      logId: row.log_id ? String(row.log_id) : undefined,
      date: String(row.attempt_date),
      subject: row.subject,
      topic: String(row.topic),
      score: Number(row.score),
      total: Number(row.total),
      answers: asAnswers(row.answers),
      createdAt: String(row.created_at),
    })),
    examAttempts: (examRes.data ?? []).map((row: Row) => ({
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
    })),
    quizAttempts: (quizRes.data ?? []).map((row: Row) => ({
      id: String(row.id),
      date: String(row.attempt_date),
      answers: asAnswers(row.answers),
      score: Number(row.score),
      total: Number(row.total),
      createdAt: String(row.created_at),
    })),
  };
}
