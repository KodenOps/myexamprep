import type { Question, StaticRow } from './types';
import type { SubjectId } from '../../types';

export function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const copy = [...items];
  const random = mulberry32(seed);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function makeQuestion(
  subject: SubjectId,
  id: string,
  topic: string,
  prompt: string,
  correct: string,
  wrong: readonly string[],
  explanation: string,
  image?: string,
  imageAlt?: string,
): Question {
  const rawOptions = [correct, ...wrong];
  const options = rawOptions.map((option) => option.trim());
  if (options.length !== 4) throw new Error(`${id}: must have exactly 4 options`);
  if (new Set(options).size !== 4) throw new Error(`${id}: duplicate options in "${options.join(' | ')}"`);
  if (!correct.trim()) throw new Error(`${id}: empty correct answer`);

  const shuffled = seededShuffle(options, hashString(id));
  const question: Question = {
    id,
    subject,
    topic,
    prompt,
    options: shuffled as [string, string, string, string],
    answer: shuffled.indexOf(correct.trim()),
    explanation,
  };
  const imagePath = image?.trim();
  if (imagePath) {
    question.image = imagePath;
    question.imageAlt = imageAlt?.trim() || prompt;
  }
  return question;
}

export function staticBank(subject: SubjectId, prefix: string, rows: StaticRow[]): Question[] {
  return rows.map(([topic, prompt, correct, wrong1, wrong2, wrong3, explanation, image, imageAlt], index) =>
    makeQuestion(
      subject,
      `${subject}-${prefix}-${String(index + 1).padStart(2, '0')}`,
      topic,
      prompt,
      correct,
      [wrong1, wrong2, wrong3],
      explanation,
      image,
      imageAlt,
    ),
  );
}

/** Format a number without trailing zeros and strip floating point noise. */
export function fmt(value: number, decimals = 2): string {
  const rounded = Number(value.toFixed(decimals));
  return String(rounded);
}

export const naira = (value: number): string => `₦${value.toLocaleString('en-NG')}`;

export function uniqueDistractors(correct: string, candidates: (string | number)[]): [string, string, string] {
  const result: string[] = [];
  for (const candidate of candidates) {
    const text = typeof candidate === 'number' ? fmt(candidate) : String(candidate);
    if (text !== correct && !result.includes(text)) result.push(text);
    if (result.length === 3) return result as [string, string, string];
  }
  let bump = 1;
  while (result.length < 3) {
    const text = `${correct} (alt ${bump})`;
    if (text !== correct && !result.includes(text)) result.push(text);
    bump += 1;
  }
  return result as [string, string, string];
}
