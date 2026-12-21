import english from './textbooks/english.json';
import mathematics from './textbooks/mathematics.json';
import physics from './textbooks/physics.json';
import chemistry from './textbooks/chemistry.json';
import biology from './textbooks/biology.json';
import economics from './textbooks/economics.json';
import government from './textbooks/government.json';
import literature from './textbooks/literature.json';
import type { AvatarId, SubjectId } from '../types';

export interface TextbookChapter {
  title: string;
  summary: string;
  keyPoints: string[];
  example: string;
  examTip: string;
  quickCheck: {
    question: string;
    options: string[];
    answer: number;
    explanation: string;
  };
}

export interface Textbook {
  id: string;
  subject: SubjectId;
  title: string;
  subtitle: string;
  file: string;
  accent: string;
  deep: string;
  soft: string;
  mascot: AvatarId;
  description: string;
  chapters: TextbookChapter[];
  playbook: string[];
}

export const TEXTBOOKS: Textbook[] = [
  english,
  mathematics,
  physics,
  chemistry,
  biology,
  economics,
  government,
  literature,
] as Textbook[];

export const TEXTBOOK_MAP: Record<string, Textbook> = Object.fromEntries(TEXTBOOKS.map((book) => [book.id, book]));
