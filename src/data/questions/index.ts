import type { Question } from './types';
import type { SubjectId, SubjectSelection } from '../../types';
import {
  SUBJECT_IDS,
  SUBJECTS,
  QUIZ_LENGTH,
  EXAM_QUESTIONS_BY_SUBJECT,
} from '../subjects';
import { SYLLABUS } from '../syllabus';
import { ENGLISH_EXAM_POOLS, englishQuestions } from './english';
import { mathematicsQuestions } from './mathematics';
import { physicsQuestions } from './physics';
import { chemistryQuestions } from './chemistry';
import { biologyQuestions } from './biology';
import { economicsQuestions } from './economics';
import { governmentQuestions } from './government';
import { literatureQuestions } from './literature';
import economicsBank from './banks/economics.json';
import governmentBank from './banks/government.json';
import literatureBank from './banks/literature.json';
import commerceBank from './banks/commerce.json';
import principles_of_accountsBank from './banks/principles-of-accounts.json';
import christian_religious_studiesBank from './banks/christian-religious-studies.json';
import islamic_studiesBank from './banks/islamic-studies.json';
import geographyBank from './banks/geography.json';
import historyBank from './banks/history.json';
import agricultural_scienceBank from './banks/agricultural-science.json';
import fine_artsBank from './banks/fine-arts.json';
import computer_studiesBank from './banks/computer-studies.json';
import frenchBank from './banks/french.json';
import hausaBank from './banks/hausa.json';
import igboBank from './banks/igbo.json';
import yorubaBank from './banks/yoruba.json';
import arabicBank from './banks/arabic.json';
import musicBank from './banks/music.json';
import home_economicsBank from './banks/home-economics.json';
import physical_health_educationBank from './banks/physical-health-education.json';

const extraBank = (data: unknown): Question[] => data as Question[];

export const QUESTION_BANK: Question[] = [
  ...englishQuestions,
  ...mathematicsQuestions,
  ...physicsQuestions,
  ...chemistryQuestions,
  ...biologyQuestions,
  ...economicsQuestions,
  ...governmentQuestions,
  ...literatureQuestions,
  ...extraBank(economicsBank),
  ...extraBank(governmentBank),
  ...extraBank(literatureBank),
  ...extraBank(commerceBank),
  ...extraBank(principles_of_accountsBank),
  ...extraBank(christian_religious_studiesBank),
  ...extraBank(islamic_studiesBank),
  ...extraBank(geographyBank),
  ...extraBank(historyBank),
  ...extraBank(agricultural_scienceBank),
  ...extraBank(fine_artsBank),
  ...extraBank(computer_studiesBank),
  ...extraBank(frenchBank),
  ...extraBank(hausaBank),
  ...extraBank(igboBank),
  ...extraBank(yorubaBank),
  ...extraBank(arabicBank),
  ...extraBank(musicBank),
  ...extraBank(home_economicsBank),
  ...extraBank(physical_health_educationBank),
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

/** Build a full mock (180 questions) or a one-subject mock (40 or 60 questions). */
export function pickExamQuestions(subjects: readonly SubjectId[], rng: () => number = Math.random): Question[] {
  const englishPaper = SYLLABUS.find((entry) => entry.subject === 'english')?.paper;
  if (!englishPaper) throw new Error('The English exam paper blueprint is missing.');

  const englishTotal = englishPaper.reduce((total, part) => total + part.questions, 0);
  if (englishTotal !== EXAM_QUESTIONS_BY_SUBJECT.english) {
    throw new Error(`The English paper blueprint totals ${englishTotal}, not 60 questions.`);
  }

  return subjects.flatMap((subject) => {
    if (subject === 'english') {
      return englishPaper.flatMap((part) => {
        const pool = ENGLISH_EXAM_POOLS[part.component];
        if (pool.length < part.questions) {
          throw new Error(
            `The English ${part.component} bank has ${pool.length} questions; ${part.questions} are required.`,
          );
        }

        const groupedQuestions = new Map<string, Question[]>();
        for (const question of pool) {
          if (!question.examGroup) continue;
          const group = groupedQuestions.get(question.examGroup) ?? [];
          group.push(question);
          groupedQuestions.set(question.examGroup, group);
        }
        const completeGroups = [...groupedQuestions.values()].filter(
          (group) => group.length >= part.questions,
        );
        if (completeGroups.length > 1) {
          const group = completeGroups[Math.floor(rng() * completeGroups.length)];
          return sampleQuestions(group, part.questions, rng);
        }
        return sampleQuestions(pool, part.questions, rng);
      });
    }

    const count = EXAM_QUESTIONS_BY_SUBJECT[subject];
    const pool = BANK_BY_SUBJECT[subject];
    if (pool.length < count) {
      throw new Error(`${subject} has ${pool.length} questions; ${count} are required for a mock.`);
    }
    return sampleQuestions(pool, count, rng);
  });
}

export function examSectionBounds(
  subjects: readonly SubjectId[],
  sectionIndex: number,
): { start: number; end: number } {
  const subject = subjects[sectionIndex];
  if (!subject) throw new RangeError(`Invalid exam section index: ${sectionIndex}`);
  const start = subjects
    .slice(0, sectionIndex)
    .reduce((total, sectionSubject) => total + EXAM_QUESTIONS_BY_SUBJECT[sectionSubject], 0);
  return { start, end: start + EXAM_QUESTIONS_BY_SUBJECT[subject] };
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
