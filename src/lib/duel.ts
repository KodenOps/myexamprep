import type { AvatarId, SubjectId } from '../types';
import { getSupabaseClient } from './supabase';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

export interface DuelRules {
  questionCount: number;
  secondsPerQuestion: number;
  basePoints: number;
  speedBonus: number;
}

export const DUEL_DEFAULT_RULES: DuelRules = {
  questionCount: 8,
  secondsPerQuestion: 15,
  basePoints: 1000,
  speedBonus: 500,
};

export interface DuelPlayer {
  usernameKey: string;
  username: string;
  avatar: AvatarId;
  score: number;
  correct: number;
  answered: number;
  answeredCurrent: number;
  isHost: boolean;
  placement: number;
}

export interface DuelRoomInvite {
  id: string;
  toKey: string;
  toUsername: string;
  toAvatar: AvatarId;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  createdAt: string;
}

export interface DuelMyAnswer {
  selected: number | null;
  correct: boolean;
  points: number;
}

export interface DuelRoom {
  id: string;
  code: string;
  subject: SubjectId;
  status: 'waiting' | 'playing' | 'finished' | 'cancelled';
  hostKey: string;
  hostUsername: string;
  questionCount: number;
  secondsPerQuestion: number;
  basePoints: number;
  speedBonus: number;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  questionIds: string[];
  currentIndex: number | null;
  remainingMs: number | null;
  players: DuelPlayer[];
  invites: DuelRoomInvite[];
  myAnswer: DuelMyAnswer | null;
  serverNow: string;
}

export interface DuelInvite {
  id: string;
  roomId: string;
  code: string;
  subject: SubjectId;
  questionCount: number;
  secondsPerQuestion: number;
  hostUsername: string;
  hostAvatar: AvatarId;
  playerCount: number;
  createdAt: string;
}

export interface DuelLeaderRow {
  usernameKey: string;
  username: string;
  avatar: AvatarId;
  duels: number;
  wins: number;
  totalScore: number;
  bestScore: number;
}

export interface DuelState {
  me: string;
  serverNow: string;
  room: DuelRoom | null;
  invites: DuelInvite[];
  leaderboard: DuelLeaderRow[];
}

export interface DuelAnswerResult {
  correct: boolean;
  points: number;
  correctAnswer: number;
  selected: number | null;
}

function requireClient() {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

function list<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export async function fetchDuelState(): Promise<DuelState> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('duel_state');
  if (error) throw new Error(error.message);
  const payload = (data ?? {}) as Row;
  return {
    me: String(payload.me ?? ''),
    serverNow: String(payload.serverNow ?? new Date().toISOString()),
    room: (payload.room ?? null) as DuelRoom | null,
    invites: list<DuelInvite>(payload.invites),
    leaderboard: list<DuelLeaderRow>(payload.leaderboard),
  };
}

export async function createDuelRoom(subject: SubjectId, rules: DuelRules): Promise<DuelRoom> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('duel_create_room', {
    p_subject: subject,
    p_question_count: rules.questionCount,
    p_seconds_per_question: rules.secondsPerQuestion,
    p_base_points: rules.basePoints,
    p_speed_bonus: rules.speedBonus,
  });
  if (error) throw new Error(error.message);
  return data as DuelRoom;
}

export async function updateDuelRoomSettings(roomId: string, rules: DuelRules): Promise<DuelRoom> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('duel_update_room_settings', {
    p_room_id: roomId,
    p_question_count: rules.questionCount,
    p_seconds_per_question: rules.secondsPerQuestion,
    p_base_points: rules.basePoints,
    p_speed_bonus: rules.speedBonus,
  });
  if (error) throw new Error(error.message);
  return data as DuelRoom;
}

export async function inviteToDuel(roomId: string, username: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.rpc('duel_invite', { p_room_id: roomId, p_username: username });
  if (error) throw new Error(error.message);
}

export async function respondToDuelInvite(inviteId: string, accept: boolean): Promise<DuelRoom | null> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('duel_respond_invite', {
    p_invite_id: inviteId,
    p_accept: accept,
  });
  if (error) throw new Error(error.message);
  const payload = (data ?? {}) as Row;
  return (payload.room ?? null) as DuelRoom | null;
}

export async function leaveDuelRoom(roomId: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.rpc('duel_leave_room', { p_room_id: roomId });
  if (error) throw new Error(error.message);
}

export async function startDuelRoom(
  roomId: string,
  questions: { id: string; answer: number }[],
): Promise<DuelRoom> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('duel_start_room', {
    p_room_id: roomId,
    p_questions: questions,
  });
  if (error) throw new Error(error.message);
  return data as DuelRoom;
}

export async function submitDuelAnswer(
  roomId: string,
  questionIndex: number,
  selected: number,
): Promise<DuelAnswerResult> {
  const supabase = requireClient();
  const { data, error } = await supabase.rpc('duel_answer', {
    p_room_id: roomId,
    p_question_index: questionIndex,
    p_selected: selected,
  });
  if (error) throw new Error(error.message);
  const payload = (data ?? {}) as Row;
  return {
    correct: Boolean(payload.correct),
    points: Number(payload.points ?? 0),
    correctAnswer: Number(payload.correctAnswer ?? 0),
    selected: payload.selected === null || payload.selected === undefined ? null : Number(payload.selected),
  };
}
