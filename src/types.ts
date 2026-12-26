export type SubjectId =
  | 'english'
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'economics'
  | 'government'
  | 'literature'
  | 'commerce'
  | 'principles-of-accounts'
  | 'christian-religious-studies'
  | 'islamic-studies'
  | 'geography'
  | 'history'
  | 'agricultural-science'
  | 'fine-arts'
  | 'computer-studies'
  | 'french'
  | 'hausa'
  | 'igbo'
  | 'yoruba'
  | 'arabic'
  | 'music'
  | 'home-economics'
  | 'physical-health-education';

export type AvatarId = 'koko' | 'numi' | 'newton' | 'kemi' | 'bibi' | 'moni' | 'zuri' | 'tobi';

export type Theme = 'light' | 'dark';

export type UserRole = 'learner' | 'admin';

export type SubjectSelection = [SubjectId, SubjectId, SubjectId, SubjectId];

export type ExamMode = 'full' | 'single';

export interface Profile {
  username: string;
  avatar: AvatarId;
  subjects: SubjectSelection;
  role: UserRole;
  theme: Theme | null;
  installPromptDismissed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LearningLog {
  id: string;
  date: string;
  subject: SubjectId;
  topic: string;
  learned: string;
  confidence: 'shaky' | 'okay' | 'solid';
  createdAt: string;
}

export interface TopicAttempt {
  id: string;
  logId?: string;
  date: string;
  subject: SubjectId;
  topic: string;
  score: number;
  total: number;
  answers: AnswerRecord[];
  createdAt: string;
}

export interface AnswerRecord {
  questionId: string;
  selected: number | null;
  correct: boolean;
}

export interface SubjectScore {
  subject: SubjectId;
  correct: number;
  total: number;
  scaled: number;
}

export interface ExamAttempt {
  id: string;
  date: string;
  mode: ExamMode;
  subjects: SubjectId[];
  answers: AnswerRecord[];
  rawScore: number;
  total: number;
  scaledScore: number;
  perSubject: SubjectScore[];
  durationSeconds: number;
  createdAt: string;
}

export interface DailyQuizAttempt {
  id: string;
  date: string;
  answers: AnswerRecord[];
  score: number;
  total: number;
  createdAt: string;
}

export interface FlashcardSession {
  id: string;
  date: string;
  subjects: SubjectId[];
  label: string;
  score: number;
  answered: number;
  durationSeconds: number;
  createdAt: string;
}

export interface FlashcardStats {
  answered: number;
  highScore: number;
  sessions: FlashcardSession[];
}

export interface SyncStatus {
  state: 'syncing' | 'synced' | 'error';
  lastSyncedAt: string | null;
}

export interface AppState {
  version: 1;
  profile: Profile | null;
  sync: SyncStatus;
  learningLogs: LearningLog[];
  topicAttempts: TopicAttempt[];
  examAttempts: ExamAttempt[];
  quizAttempts: DailyQuizAttempt[];
  quizPromptDate?: string;
  flashcards: FlashcardStats;
}
