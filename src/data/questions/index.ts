import type { Question } from './types';
import type { SubjectId, SubjectSelection } from '../../types';
import { SUBJECT_IDS, SUBJECTS, QUIZ_LENGTH, EXAM_QUESTIONS_PER_SUBJECT } from '../subjects';
import { englishQuestions } from './english';
import { mathematicsQuestions } from './mathematics';
import { physicsQuestions } from './physics';
import { chemistryQuestions } from './chemistry';
import { biologyQuestions } from './biology';
import { economicsQuestions } from './economics';
import { governmentQuestions } from './government';
import { literatureQuestions } from './literature';

export const QUESTION_BANK: Question[] = [
  ...englishQuestions,
  ...mathematicsQuestions,
  ...physicsQuestions,
  ...chemistryQuestions,
  ...biologyQuestions,
  ...economicsQuestions,
  ...governmentQuestions,
  ...literatureQuestions,
];

export const QUESTION_MAP: Map<string, Question> = new Map(QUESTION_BANK.map((q) => [q.id, q]));

export const BANK_BY_SUBJECT: Record<SubjectId, Question[]> = Object.fromEntries(
  SUBJECT_IDS.map((subject) => [subject, QUESTION_BANK.filter((q) => q.subject === subject)]),
) as Record<SubjectId, Question[]>;

export const BANK_BY_TOPIC: Map<string, Question[]> = new Map();
for (const question of QUESTION_BANK) {
  const key = `${question.subject}::${question.topic}`;
  const list = BANK_BY_TOPIC.get(key) ?? [];
  list.push(question);
  BANK_BY_TOPIC.set(key, list);
}

export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function sampleQuestions(pool: readonly Question[], count: number, rng: () => number = Math.random): Question[] {
  return shuffle(pool, rng).slice(0, count);
}

/** Build a 240-question mock: 60 questions from each of the four selected subjects. */
export function pickExamQuestions(subjects: SubjectSelection, rng: () => number = Math.random): Question[] {
  return subjects.flatMap((subject) => sampleQuestions(BANK_BY_SUBJECT[subject], EXAM_QUESTIONS_PER_SUBJECT, rng));
}

/** Pick a short topic check, preferring questions on the exact topic. */
export function pickTopicQuestions(subject: SubjectId, topic: string, count = 5, rng: () => number = Math.random): Question[] {
  const topicPool = BANK_BY_TOPIC.get(`${subject}::${topic}`) ?? [];
  if (topicPool.length >= count) return sampleQuestions(topicPool, count, rng);
  const rest = BANK_BY_SUBJECT[subject].filter((q) => q.topic !== topic);
  return shuffle([...topicPool, ...sampleQuestions(rest, count - topicPool.length, rng)], rng);
}

export const TOPIC_TEST_LENGTH = 20;

export const FLASHCARD_SECONDS = { mathematics: 40, other: 20 } as const;

/**
 * Pick a topic test: up to `count` questions from one topic only.
 * If the topic has fewer than `count` questions, return all of them.
 */
export function pickTopicTest(subject: SubjectId, topic: string, count = TOPIC_TEST_LENGTH, rng: () => number = Math.random): Question[] {
  const topicPool = BANK_BY_TOPIC.get(`${subject}::${topic}`) ?? [];
  return sampleQuestions(topicPool, count, rng);
}

/** Pick one random question for a flashcard. Never repeats the current card if another exists. */
export function pickFlashcardQuestion(
  subjects: readonly SubjectId[],
  excludeId?: string,
  rng: () => number = Math.random,
): Question {
  const pool = QUESTION_BANK.filter((question) => subjects.includes(question.subject) && question.id !== excludeId);
  const source = pool.length > 0 ? pool : QUESTION_BANK;
  return source[Math.floor(rng() * source.length)];
}

/** Seconds allowed for a flashcard: 40 for Mathematics, 20 for other subjects. */
export function flashcardSeconds(subject: SubjectId): number {
  return subject === 'mathematics' ? FLASHCARD_SECONDS.mathematics : FLASHCARD_SECONDS.other;
}

/** Build the 10-question daily quiz across the user's four subjects (3 + 3 + 2 + 2). */
export function pickDailyQuiz(subjects: SubjectSelection, rng: () => number = Math.random): Question[] {
  const pattern = [3, 3, 2, 2];
  const picked = pattern.flatMap((count, index) => sampleQuestions(BANK_BY_SUBJECT[subjects[index]], count, rng));
  const result = shuffle(picked, rng);
  return result.slice(0, QUIZ_LENGTH);
}

export function subjectQuestionCount(subject: SubjectId): number {
  return BANK_BY_SUBJECT[subject].length;
}

export function topicNamesWithCounts(subject: SubjectId): { topic: string; count: number }[] {
  return SUBJECTS[subject].topics.map((topic) => ({
    topic,
    count: BANK_BY_TOPIC.get(`${subject}::${topic}`)?.length ?? 0,
  }));
}

export type { Question };
