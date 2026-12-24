import type { AvatarId, SubjectId } from '../types';

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  color: string;
  deep: string;
  soft: string;
  mascot: AvatarId;
  mascotName: string;
  tagline: string;
  blurb: string;
  topics: string[];
}

export interface AvatarMeta {
  id: AvatarId;
  name: string;
  image: string;
  color: string;
  personality: string;
  subject: SubjectId | 'guide';
}

export const AVATARS: AvatarMeta[] = [
  { id: 'koko', name: 'Koko', image: '/mascots/koko.webp', color: '#c9f26b', personality: 'Word wizard. Never runs out of chatter or synonyms.', subject: 'english' },
  { id: 'numi', name: 'Numi', image: '/mascots/numi.webp', color: '#ffb38a', personality: 'Number cruncher. Believes every problem has a pattern.', subject: 'mathematics' },
  { id: 'newton', name: 'Newton', image: '/mascots/newton.webp', color: '#ffd34e', personality: 'Curious fox. Asks "but why?" until the idea clicks.', subject: 'physics' },
  { id: 'kemi', name: 'Kemi', image: '/mascots/kemi.webp', color: '#ffb7d1', personality: 'Lab adventurer. Turns reactions into "aha!" moments.', subject: 'chemistry' },
  { id: 'bibi', name: 'Bibi', image: '/mascots/bibi.webp', color: '#a8ecc3', personality: 'Nature detective. Finds the science in everyday life.', subject: 'biology' },
  { id: 'moni', name: 'Moni', image: '/mascots/moni.webp', color: '#ffd98a', personality: 'Smart saver. Makes demand, supply and budgets make sense.', subject: 'economics' },
  { id: 'zuri', name: 'Zuri', image: '/mascots/zuri.webp', color: '#d4c4ff', personality: 'Story owl. Reads between the lines and loves a plot twist.', subject: 'literature' },
  { id: 'tobi', name: 'Tobi', image: '/mascots/tobi.webp', color: '#b7e4a8', personality: 'Steady planner. Knows how systems and governments work.', subject: 'government' },
];

export const AVATAR_MAP: Record<AvatarId, AvatarMeta> = Object.fromEntries(
  AVATARS.map((avatar) => [avatar.id, avatar]),
) as Record<AvatarId, AvatarMeta>;

export const SUBJECTS: Record<SubjectId, SubjectMeta> = {
  english: {
    id: 'english',
    name: 'Use of English',
    shortName: 'English',
    color: '#a8e86a',
    deep: '#2f7d1c',
    soft: '#efffd9',
    mascot: 'koko',
    mascotName: 'Koko',
    tagline: 'Words are your superpower.',
    blurb: 'Comprehension, prescribed reading text, cloze, vocabulary, grammar and oral forms.',
    topics: ['Comprehension', 'Cloze Test', 'Reading Text', 'Sentence Interpretation', 'Synonyms', 'Antonyms', 'Grammar & Structure', 'Oral Forms'],
  },
  mathematics: {
    id: 'mathematics',
    name: 'Mathematics',
    shortName: 'Maths',
    color: '#ff9d6c',
    deep: '#b4441b',
    soft: '#fff0e7',
    mascot: 'numi',
    mascotName: 'Numi',
    tagline: 'Patterns, logic and clever shortcuts.',
    blurb: 'Number work, algebra, geometry, calculus, statistics and probability.',
    topics: [
      'Number & Numeration',
      'Fractions & Percentages',
      'Indices & Logarithms',
      'Algebra',
      'Equations & Inequalities',
      'Sequences & Series',
      'Geometry & Mensuration',
      'Trigonometry',
      'Coordinate Geometry',
      'Calculus',
      'Statistics',
      'Probability',
    ],
  },
  physics: {
    id: 'physics',
    name: 'Physics',
    shortName: 'Physics',
    color: '#ffd84e',
    deep: '#946600',
    soft: '#fff8d9',
    mascot: 'newton',
    mascotName: 'Newton',
    tagline: 'Look closer. Everything has a reason.',
    blurb: 'Measurement, motion, forces, energy, heat, waves, optics, electricity, magnetism and modern physics.',
    topics: [
      'Measurements & Units',
      'Motion & Vectors',
      'Gravitation & Circular Motion',
      'Forces, Equilibrium & Machines',
      'Work, Energy & Power',
      'Friction & Elasticity',
      'Pressure & Fluids',
      'Heat & Thermodynamics',
      'Waves & Sound',
      'Light & Optics',
      'Electrostatics & Capacitors',
      'Current Electricity & Cells',
      'Magnetism & Electromagnetic Induction',
      'Modern Physics & Electronics',
    ],
  },
  chemistry: {
    id: 'chemistry',
    name: 'Chemistry',
    shortName: 'Chemistry',
    color: '#ff8fb8',
    deep: '#a02b5b',
    soft: '#ffeef5',
    mascot: 'kemi',
    mascotName: 'Kemi',
    tagline: 'Mix things up. See what happens.',
    blurb: 'Separation, stoichiometry, atoms, bonding, acids, redox, organic chemistry, metals and nuclear chemistry.',
    topics: [
      'Separation & Purification',
      'Stoichiometry & Gas Laws',
      'Atomic Structure & Periodicity',
      'Chemical Bonding & Structure',
      'Air, Water & Solubility',
      'Acids, Bases & Salts',
      'Redox & Electrolysis',
      'Energy, Rates & Equilibrium',
      'Non-metals & Their Compounds',
      'Metals & Their Compounds',
      'Organic Chemistry',
      'Chemistry, Industry & Environment',
      'Nuclear Chemistry',
    ],
  },
  biology: {
    id: 'biology',
    name: 'Biology',
    shortName: 'Biology',
    color: '#65d99a',
    deep: '#146b40',
    soft: '#e9fbf1',
    mascot: 'bibi',
    mascotName: 'Bibi',
    tagline: 'Life is the best story ever told.',
    blurb: 'Variety of organisms, form and function, ecology, heredity, evolution and biotechnology.',
    topics: [
      'Variety of Organisms',
      'Cell Structure & Organisation',
      'Plant Nutrition & Transport',
      'Animal Nutrition',
      'Transport & Respiration',
      'Excretion, Support & Movement',
      'Reproduction & Growth',
      'Coordination & Control',
      'Ecology',
      'Soil, Humans & Environment',
      'Heredity & Variation',
      'Evolution & Biotechnology',
    ],
  },
  economics: {
    id: 'economics',
    name: 'Economics',
    shortName: 'Economics',
    color: '#ffbe55',
    deep: '#8d5600',
    soft: '#fff4df',
    mascot: 'moni',
    mascotName: 'Moni',
    tagline: 'Follow the money. Understand the choices.',
    blurb: 'Demand and supply, markets, national income, money and trade.',
    topics: ['Basic Concepts', 'Demand & Supply', 'Production & Cost', 'Market Structures', 'National Income', 'Money & Banking', 'Public Finance', 'International Trade'],
  },
  government: {
    id: 'government',
    name: 'Government',
    shortName: 'Government',
    color: '#a998ff',
    deep: '#4a34b8',
    soft: '#f1eeff',
    mascot: 'tobi',
    mascotName: 'Tobi',
    tagline: 'Know how power works.',
    blurb: 'Political ideas, constitutions, Nigerian politics and world affairs.',
    topics: ['Political Concepts', 'Constitution & Federalism', 'Organs of Government', 'Nigerian Politics', 'Elections & Parties', 'International Relations', 'Public Administration'],
  },
  literature: {
    id: 'literature',
    name: 'Literature in English',
    shortName: 'Literature',
    color: '#f29bd8',
    deep: '#9b2d7a',
    soft: '#fff0fb',
    mascot: 'zuri',
    mascotName: 'Zuri',
    tagline: 'Read deeply. Feel everything.',
    blurb: 'Literary devices, drama, poetry, prose and oral literature.',
    topics: ['Literary Terms & Devices', 'Drama', 'Poetry', 'Prose', 'Oral Literature'],
  },
};

export const SUBJECT_LIST: SubjectMeta[] = [
  SUBJECTS.english,
  SUBJECTS.mathematics,
  SUBJECTS.physics,
  SUBJECTS.chemistry,
  SUBJECTS.biology,
  SUBJECTS.economics,
  SUBJECTS.government,
  SUBJECTS.literature,
];

export const OPTIONAL_SUBJECTS: SubjectId[] = SUBJECT_LIST.filter((s) => s.id !== 'english').map((s) => s.id);

export const SUBJECT_IDS = SUBJECT_LIST.map((s) => s.id);

export const PASS_MARK = 50;

export const QUIZ_LENGTH = 10;
export const EXAM_QUESTIONS_BY_SUBJECT: Record<SubjectId, number> = {
  english: 60,
  mathematics: 40,
  physics: 40,
  chemistry: 40,
  biology: 40,
  economics: 40,
  government: 40,
  literature: 40,
};
export const EXAM_TOTAL_QUESTIONS =
  EXAM_QUESTIONS_BY_SUBJECT.english + EXAM_QUESTIONS_BY_SUBJECT.mathematics * 3;
export const EXAM_DURATION_SECONDS = 120 * 60;

/** Time allowed for a paper: the full 120 minutes split by question count. */
export function examDurationForSubjects(subjects: readonly SubjectId[]): number {
  const questionCount = subjects.reduce((sum, subject) => sum + EXAM_QUESTIONS_BY_SUBJECT[subject], 0);
  return Math.round((EXAM_DURATION_SECONDS * questionCount) / EXAM_TOTAL_QUESTIONS);
}
