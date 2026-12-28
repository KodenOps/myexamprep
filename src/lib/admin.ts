import type {
  AnswerRecord,
  AvatarId,
  ExamMode,
  SubjectId,
  SubjectSelection,
  SubjectScore,
  Theme,
  UserRole,
} from '../types';
import { getSupabaseClient } from './supabase';
import { parseDuelSettings, type DuelSettings } from './duel';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

export interface AdminStats {
  learners: number;
  admins: number;
  activeSessions: number;
  eventsToday: number;
}

export interface AdminProfile {
  usernameKey: string;
  username: string;
  role: UserRole;
  avatar: AvatarId;
  subjects: SubjectSelection;
  theme: Theme | null;
  installPromptDismissed: boolean;
  quizPromptDate: string | null;
  flashcardsAnswered: number;
  flashcardsHighScore: number;
  createdAt: string;
  updatedAt: string;
  lastActiveAt: string | null;
  learningLogs: number;
  topicAttempts: number;
  examAttempts: number;
  quizAttempts: number;
  flashcardSessions: number;
}

export interface AdminSession {
  usernameKey: string;
  createdAt: string;
  expiresAt: string;
}

export interface AdminActivity {
  id: string;
  usernameKey: string;
  type: string;
  summary: string;
  detail: Record<string, unknown>;
  createdAt: string;
}

export interface AdminLearningLog {
  id: string;
  usernameKey: string;
  date: string;
  subject: SubjectId;
  topic: string;
  learned: string;
  confidence: 'shaky' | 'okay' | 'solid';
  createdAt: string;
}

export interface AdminTopicAttempt {
  id: string;
  usernameKey: string;
  date: string;
  logId: string | null;
  subject: SubjectId;
  topic: string;
  score: number;
  total: number;
  answers: AnswerRecord[];
  createdAt: string;
}

export interface AdminExamAttempt {
  id: string;
  usernameKey: string;
  date: string;
  subjects: SubjectId[];
  answers: AnswerRecord[];
  rawScore: number;
  total: number;
  scaledScore: number;
  perSubject: SubjectScore[];
  durationSeconds: number;
  createdAt: string;
}

export interface AdminQuizAttempt {
  id: string;
  usernameKey: string;
  date: string;
  answers: AnswerRecord[];
  score: number;
  total: number;
  createdAt: string;
}

export interface AdminFlashcardSession {
  id: string;
  usernameKey: string;
  date: string;
  subjects: SubjectId[];
  label: string;
  score: number;
  answered: number;
  durationSeconds: number;
  createdAt: string;
}

export interface AdminDuelRoom {
  id: string;
  code: string;
  hostKey: string;
  subject: SubjectId;
  status: 'waiting' | 'playing' | 'finished' | 'cancelled';
  questionCount: number;
  secondsPerQuestion: number;
  basePoints: number;
  speedBonus: number;
  questions: { id: string; answer: number }[];
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
}

export interface AdminDuelPlayer {
  roomId: string;
  usernameKey: string;
  joinedAt: string;
}

export interface AdminDuelInvite {
  id: string;
  roomId: string;
  fromKey: string;
  toKey: string;
  status: string;
  createdAt: string;
}

export interface AdminDuelAnswer {
  roomId: string;
  usernameKey: string;
  questionIndex: number;
  selected: number | null;
  ms: number;
  correct: boolean;
  points: number;
  createdAt: string;
}

export interface AdminDuelResult {
  id: string;
  roomId: string;
  usernameKey: string;
  subject: SubjectId;
  score: number;
  correct: number;
  total: number;
  placement: number;
  playedAt: string;
}

export interface AdminOverview {
  generatedAt: string;
  stats: AdminStats;
  profiles: AdminProfile[];
  sessions: AdminSession[];
  activity: AdminActivity[];
  learningLogs: AdminLearningLog[];
  topicAttempts: AdminTopicAttempt[];
  examAttempts: AdminExamAttempt[];
  quizAttempts: AdminQuizAttempt[];
  flashcardSessions: AdminFlashcardSession[];
  duelSettings: DuelSettings;
  duelRooms: AdminDuelRoom[];
  duelPlayers: AdminDuelPlayer[];
  duelInvites: AdminDuelInvite[];
  duelAnswers: AdminDuelAnswer[];
  duelResults: AdminDuelResult[];
}

function requireClient() {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

function list<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function normalizeMode(attempt: AdminExamAttempt): ExamMode {
  return attempt.perSubject.length === 1 || attempt.subjects.length === 1 ? 'single' : 'full';
}

export { normalizeMode };

export async function fetchAdminOverview(): Promise<AdminOverview> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('admin_overview');
  if (error) throw new Error(error.message);
  if (!data || typeof data !== 'object') throw new Error('The admin data is empty.');

  const payload = data as Row;
  const stats = (payload.stats ?? {}) as Row;

  return {
    generatedAt: String(payload.generatedAt ?? new Date().toISOString()),
    stats: {
      learners: Number(stats.learners ?? 0),
      admins: Number(stats.admins ?? 0),
      activeSessions: Number(stats.activeSessions ?? 0),
      eventsToday: Number(stats.eventsToday ?? 0),
    },
    profiles: list<AdminProfile>(payload.profiles),
    sessions: list<AdminSession>(payload.sessions),
    activity: list<AdminActivity>(payload.activity),
    learningLogs: list<AdminLearningLog>(payload.learningLogs),
    topicAttempts: list<AdminTopicAttempt>(payload.topicAttempts),
    examAttempts: list<AdminExamAttempt>(payload.examAttempts),
    quizAttempts: list<AdminQuizAttempt>(payload.quizAttempts),
    flashcardSessions: list<AdminFlashcardSession>(payload.flashcardSessions),
    duelSettings: parseDuelSettings(payload.duelSettings),
    duelRooms: list<AdminDuelRoom>(payload.duelRooms),
    duelPlayers: list<AdminDuelPlayer>(payload.duelPlayers),
    duelInvites: list<AdminDuelInvite>(payload.duelInvites),
    duelAnswers: list<AdminDuelAnswer>(payload.duelAnswers),
    duelResults: list<AdminDuelResult>(payload.duelResults),
  };
}

export async function canClaimFirstAdmin(): Promise<boolean> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('admin_bootstrap_state');
  if (error) throw new Error(error.message);
  return Boolean(data);
}

export async function claimFirstAdmin(): Promise<boolean> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('claim_admin');
  if (error) throw new Error(error.message);
  return Boolean(data);
}

export async function updateDuelSettings(settings: DuelSettings): Promise<DuelSettings> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('admin_update_duel_settings', {
    p_subjects: settings.enabledSubjects,
    p_question_count: settings.questionCount,
    p_seconds_per_question: settings.secondsPerQuestion,
    p_base_points: settings.basePoints,
    p_speed_bonus: settings.speedBonus,
  });
  if (error) throw new Error(error.message);
  return parseDuelSettings(data);
}

export async function setUserRole(username: string, role: UserRole): Promise<{ usernameKey: string; role: UserRole }> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('admin_set_role', {
    p_username: username,
    p_role: role,
  });
  if (error) throw new Error(error.message);
  const result = (data ?? {}) as Row;
  return {
    usernameKey: String(result.usernameKey ?? username.toLowerCase()),
    role: result.role === 'admin' ? 'admin' : 'learner',
  };
}
