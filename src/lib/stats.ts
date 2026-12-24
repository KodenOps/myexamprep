import type { AnswerRecord, AppState, SubjectId } from '../types';
import { QUESTION_MAP } from '../data/questions';
import { SUBJECTS, SUBJECT_LIST } from '../data/subjects';
import { calcStreak, dayKey, shiftDayKey } from './date';

export interface OverallStats {
  answered: number;
  correct: number;
  accuracy: number;
  streak: number;
  longestStreak: number;
  examsTaken: number;
  bestExam: number;
  topicChecks: number;
  quizzesTaken: number;
  bestQuiz: number;
}

/** A day counts for the streak only when the user logged learning AND completed a topic check on that same day. */
export function activeDaysFromState(state: AppState): Set<string> {
  const logsById = new Map(state.learningLogs.map((log) => [log.id, log]));
  const active = new Set<string>();
  for (const attempt of state.topicAttempts) {
    const log = attempt.logId ? logsById.get(attempt.logId) : undefined;
    if (log && log.date === attempt.date) active.add(attempt.date);
  }
  return active;
}

export function allAnswers(state: AppState): AnswerRecord[] {
  return [
    ...state.topicAttempts.flatMap((attempt) => attempt.answers),
    ...state.quizAttempts.flatMap((attempt) => attempt.answers),
    ...state.examAttempts.flatMap((attempt) => attempt.answers),
  ];
}

export function overallStats(state: AppState): OverallStats {
  const activeDays = activeDaysFromState(state);
  const streak = calcStreak(activeDays);
  const answers = allAnswers(state);
  const correct = answers.filter((answer) => answer.correct).length;
  const fullExamScores = state.examAttempts
    .filter((attempt) => attempt.mode !== 'single')
    .map((attempt) => attempt.scaledScore);
  const quizScores = state.quizAttempts.map((attempt) => Math.round((attempt.score / attempt.total) * 100));
  return {
    answered: answers.length,
    correct,
    accuracy: answers.length ? Math.round((correct / answers.length) * 100) : 0,
    streak: streak.current,
    longestStreak: streak.longest,
    examsTaken: state.examAttempts.length,
    bestExam: fullExamScores.length ? Math.max(...fullExamScores) : 0,
    topicChecks: state.topicAttempts.length,
    quizzesTaken: state.quizAttempts.length,
    bestQuiz: quizScores.length ? Math.max(...quizScores) : 0,
  };
}

export interface SubjectStat {
  subject: SubjectId;
  answered: number;
  correct: number;
  accuracy: number;
}

export function subjectStats(state: AppState): SubjectStat[] {
  const buckets: Record<string, { answered: number; correct: number }> = {};
  for (const subject of SUBJECT_LIST) buckets[subject.id] = { answered: 0, correct: 0 };

  for (const answer of allAnswers(state)) {
    const question = QUESTION_MAP.get(answer.questionId);
    if (!question) continue;
    const bucket = buckets[question.subject];
    bucket.answered += 1;
    if (answer.correct) bucket.correct += 1;
  }

  return SUBJECT_LIST.map((meta) => {
    const bucket = buckets[meta.id];
    return {
      subject: meta.id,
      answered: bucket.answered,
      correct: bucket.correct,
      accuracy: bucket.answered ? Math.round((bucket.correct / bucket.answered) * 100) : 0,
    };
  });
}

export function todayMission(state: AppState): {
  today: string;
  logsToday: AppState['learningLogs'];
  logDone: boolean;
  checkDone: boolean;
  logsNeedingCheck: AppState['learningLogs'];
  complete: boolean;
} {
  const today = dayKey();
  const logsToday = state.learningLogs.filter((log) => log.date === today);
  const attemptsToday = state.topicAttempts.filter((attempt) => attempt.date === today);
  const attemptedLogIds = new Set(attemptsToday.map((attempt) => attempt.logId).filter(Boolean));
  const logsNeedingCheck = logsToday.filter((log) => !attemptedLogIds.has(log.id));
  const checkDone = attemptsToday.some((attempt) => {
    const log = state.learningLogs.find((item) => item.id === attempt.logId);
    return Boolean(log && log.date === today);
  });
  return {
    today,
    logsToday,
    logDone: logsToday.length > 0,
    checkDone,
    logsNeedingCheck,
    complete: logsToday.length > 0 && checkDone,
  };
}

export function weekActivity(state: AppState, days = 7): { date: string; active: boolean; questions: number }[] {
  const active = activeDaysFromState(state);
  const today = dayKey();
  return Array.from({ length: days }, (_, index) => {
    const date = shiftDayKey(today, index - (days - 1));
    const questions =
      state.topicAttempts.filter((a) => a.date === date).reduce((sum, a) => sum + a.total, 0) +
      state.quizAttempts.filter((a) => a.date === date).reduce((sum, a) => sum + a.total, 0) +
      state.examAttempts.filter((a) => a.date === date).reduce((sum, a) => sum + a.total, 0);
    return { date, active: active.has(date), questions };
  });
}

export interface GradeInfo {
  label: string;
  title: string;
  message: string;
  tone: 'fire' | 'strong' | 'okay' | 'grow';
}

export function gradeForPercent(percent: number): GradeInfo {
  if (percent >= 80) {
    return {
      label: 'Star mode',
      title: 'You are flying!',
      message: 'Brilliant work. Keep this energy and help a friend learn it too.',
      tone: 'fire',
    };
  }
  if (percent >= 65) {
    return {
      label: 'Strong work',
      title: 'Solid stuff!',
      message: 'You have a strong grip on this. A little polish and you are unstoppable.',
      tone: 'strong',
    };
  }
  if (percent >= 50) {
    return {
      label: 'Getting there',
      title: 'Momentum is building.',
      message: 'Good effort. Review the misses and run it back. You are closer than you think.',
      tone: 'okay',
    };
  }
  return {
    label: 'Keep building',
    title: 'No shaking. Keep going.',
    message: 'Every wrong answer is a clue. Read the explanations and try again tomorrow.',
    tone: 'grow',
  };
}

export function subjectName(subject: SubjectId): string {
  return SUBJECTS[subject].shortName;
}

export function percent(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

export function latestSubjectAccuracy(state: AppState, subject: SubjectId): number {
  const attempts = state.topicAttempts.filter((attempt) => attempt.subject === subject);
  if (attempts.length === 0) return 0;
  const score = attempts.reduce((sum, attempt) => sum + attempt.score, 0);
  const total = attempts.reduce((sum, attempt) => sum + attempt.total, 0);
  return percent(score, total);
}
