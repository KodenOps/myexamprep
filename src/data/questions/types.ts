import type { SubjectId } from '../../types';

export interface Question {
  id: string;
  subject: SubjectId;
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  answer: number;
  explanation: string;
}

/** Compact row for handwritten questions: [topic, prompt, correct, wrong1, wrong2, wrong3, explanation] */
export type StaticRow = [string, string, string, string, string, string, string];
