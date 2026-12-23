import type { SubjectId } from '../../types';
import type { EnglishPaperComponent } from '../syllabus';

export interface Question {
  id: string;
  subject: SubjectId;
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  answer: number;
  explanation: string;
  examComponent?: EnglishPaperComponent;
  examGroup?: string;
  /** Optional diagram or illustration path. Put files in public/questions/, then use '/questions/file.svg'. */
  image?: string;
  /** Short text description of the image for screen readers. */
  imageAlt?: string;
}

/**
 * Compact row for handwritten questions:
 * [topic, prompt, correct, wrong1, wrong2, wrong3, explanation, image?, imageAlt?]
 * To add a diagram, put the file in public/questions/ and add its path and a short description as items 8 and 9.
 */
export type StaticRow = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string?,
  string?,
];
