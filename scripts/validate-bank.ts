import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  QUESTION_BANK,
  BANK_BY_SUBJECT,
  BANK_BY_TOPIC,
  examSectionBounds,
} from '../src/data/questions/index';
import { ENGLISH_EXAM_POOLS } from '../src/data/questions/english';
import {
  SUBJECTS,
  SUBJECT_IDS,
  SUBJECT_LIST,
  EXAM_QUESTIONS_BY_SUBJECT,
  EXAM_TOTAL_QUESTIONS,
} from '../src/data/subjects';
import { SYLLABUS } from '../src/data/syllabus';
import { pickDailyQuiz, pickExamQuestions, pickTopicQuestions } from '../src/data/questions/index';
import type { SubjectSelection } from '../src/types';

let failures = 0;
function fail(message: string) {
  failures += 1;
  console.error(`FAIL: ${message}`);
}

const ids = new Set<string>();
for (const q of QUESTION_BANK) {
  if (ids.has(q.id)) fail(`duplicate id ${q.id}`);
  ids.add(q.id);
  if (q.options.length !== 4) fail(`${q.id} has ${q.options.length} options`);
  if (new Set(q.options).size !== 4) fail(`${q.id} has duplicate options`);
  if (q.answer < 0 || q.answer > 3) fail(`${q.id} has invalid answer index`);
  if (!SUBJECTS[q.subject].topics.includes(q.topic)) fail(`${q.id} has unknown topic "${q.topic}"`);
  if (!q.explanation.trim()) fail(`${q.id} has no explanation`);
  if (q.image !== undefined) {
    if (!q.image.trim()) fail(`${q.id} has an empty image path`);
    else if (q.image.startsWith('/') && !existsSync(join(process.cwd(), 'public', q.image))) {
      fail(`${q.id} image file not found: public${q.image}`);
    }
    if (!q.imageAlt?.trim()) fail(`${q.id} has an image but no alt text`);
  }
}

const prompts = new Set<string>();
for (const q of QUESTION_BANK) {
  const key = `${q.subject}::${q.prompt.trim().toLowerCase()}`;
  if (prompts.has(key)) fail(`duplicate prompt in ${q.subject}: ${q.prompt}`);
  prompts.add(key);
  if (/(?:question\s+paper|use\s+of\s+english\s+paper)\s+type/i.test(q.prompt)) {
    fail(`${q.id} asks about an administrative paper type`);
  }
  if (q.subject === 'english' && q.prompt.trim().split(/\s+/).length === 1) {
    fail(`${q.id} has an incomplete one-word prompt`);
  }
  if (
    q.examComponent === 'Reading text' &&
    !q.prompt.toLowerCase().startsWith('in wounds to wings,')
  ) {
    fail(`${q.id} is missing the Wounds to Wings prompt prefix`);
  }
  if (q.subject === 'english' && !q.examComponent) {
    fail(`${q.id} has no English exam-section classification`);
  }
  if (
    q.subject === 'english' &&
    (q.topic === 'Synonyms' || q.topic === 'Antonyms') &&
    !/\b[A-Z][A-Z-]{2,}\b/.test(q.prompt)
  ) {
    fail(`${q.id} does not capitalize its target word`);
  }
}

console.log('Question bank');
console.log('=============');
for (const meta of SUBJECT_LIST) {
  const questions = BANK_BY_SUBJECT[meta.id];
  console.log(`${meta.name.padEnd(22)} ${String(questions.length).padStart(3)} questions`);
  const examCount = EXAM_QUESTIONS_BY_SUBJECT[meta.id];
  if (questions.length < examCount) fail(`${meta.id} has only ${questions.length} questions; exam needs ${examCount}`);
  for (const topic of meta.topics) {
    const count = BANK_BY_TOPIC.get(`${meta.id}::${topic}`)?.length ?? 0;
    console.log(`   - ${topic.padEnd(32)} ${String(count).padStart(2)}`);
    if (count < 5) fail(`${meta.id} / ${topic} has only ${count}; topic check needs 5`);
  }
}
console.log(`TOTAL: ${QUESTION_BANK.length} questions`);

if (QUESTION_BANK.length <= 400) fail('bank must contain more than 400 questions');
if (EXAM_TOTAL_QUESTIONS !== 180) fail(`mock totals ${EXAM_TOTAL_QUESTIONS} questions; expected 180`);
for (const subject of SUBJECT_IDS.filter((subject) => subject !== 'english')) {
  if (EXAM_QUESTIONS_BY_SUBJECT[subject] !== 40) {
    fail(`${subject} is configured for ${EXAM_QUESTIONS_BY_SUBJECT[subject]} questions; expected 40`);
  }
}

for (const subject of SUBJECT_IDS) {
  if (!SYLLABUS.some((entry) => entry.subject === subject)) fail(`no syllabus for ${subject}`);
}
for (const entry of SYLLABUS) {
  const pdfPath = join(process.cwd(), 'public', 'syllabus', entry.file);
  if (!existsSync(pdfPath)) fail(`syllabus PDF missing: public/syllabus/${entry.file}`);
}

const englishPaper = SYLLABUS.find((entry) => entry.subject === 'english');
if (!englishPaper?.paper) {
  fail('English paper blueprint is missing');
} else {
  const paperTotal = englishPaper.paper.reduce((total, part) => total + part.questions, 0);
  if (paperTotal !== EXAM_QUESTIONS_BY_SUBJECT.english) {
    fail(`English syllabus paper totals ${paperTotal}; expected ${EXAM_QUESTIONS_BY_SUBJECT.english}`);
  }
  for (const part of englishPaper.paper) {
    const poolCount = ENGLISH_EXAM_POOLS[part.component].length;
    if (poolCount < part.questions) {
      fail(`English ${part.component} has ${poolCount} questions; needs ${part.questions}`);
    }
  }
}

// Simulate 25 exam builds and 25 daily quizzes with different random orders.
const subjects: SubjectSelection = ['english', 'mathematics', 'physics', 'biology'];
let expectedSectionStart = 0;
subjects.forEach((subject, index) => {
  const bounds = examSectionBounds(subjects, index);
  if (bounds.start !== expectedSectionStart) {
    fail(`${subject} section starts at ${bounds.start}; expected ${expectedSectionStart}`);
  }
  expectedSectionStart += EXAM_QUESTIONS_BY_SUBJECT[subject];
  if (bounds.end !== expectedSectionStart) {
    fail(`${subject} section ends at ${bounds.end}; expected ${expectedSectionStart}`);
  }
});
if (expectedSectionStart !== EXAM_TOTAL_QUESTIONS) {
  fail(`section ranges total ${expectedSectionStart}; expected ${EXAM_TOTAL_QUESTIONS}`);
}

for (let run = 0; run < 25; run += 1) {
  const exam = pickExamQuestions(subjects);
  if (exam.length !== EXAM_TOTAL_QUESTIONS) fail(`exam run ${run} returned ${exam.length} questions`);
  for (const subject of subjects) {
    const count = exam.filter((q) => q.subject === subject).length;
    if (count !== EXAM_QUESTIONS_BY_SUBJECT[subject]) {
      fail(`exam run ${run}: ${subject} got ${count} questions`);
    }
  }
  if (new Set(exam.map((q) => q.id)).size !== EXAM_TOTAL_QUESTIONS) {
    fail(`exam run ${run} contains repeated questions`);
  }
  if (englishPaper?.paper) {
    for (const part of englishPaper.paper) {
      const selected = exam.filter((q) => q.examComponent === part.component);
      if (selected.length !== part.questions) {
        fail(`exam run ${run}: English ${part.component} got ${selected.length} questions`);
      }
      if (
        part.component === 'Comprehension passage' &&
        new Set(selected.map((q) => q.examGroup)).size !== 1
      ) {
        fail(`exam run ${run}: English ${part.component} mixed passage groups`);
      }
    }
  }

  const quiz = pickDailyQuiz(subjects);
  if (quiz.length !== 10) fail(`quiz run ${run} returned ${quiz.length} questions`);
  if (new Set(quiz.map((q) => q.id)).size !== 10) fail(`quiz run ${run} contains repeated questions`);
  for (const subject of subjects) {
    const count = quiz.filter((q) => q.subject === subject).length;
    if (count !== (subject === 'english' || subject === 'mathematics' ? 3 : 2)) {
      fail(`quiz run ${run}: ${subject} got ${count} questions`);
    }
  }
  for (const subject of SUBJECT_IDS) {
    for (const topic of SUBJECTS[subject].topics) {
      const check = pickTopicQuestions(subject, topic, 5);
      if (check.length !== 5) fail(`topic check ${subject}/${topic} returned ${check.length}`);
      if (new Set(check.map((q) => q.id)).size !== 5) fail(`topic check ${subject}/${topic} has repeats`);
    }
  }
}

if (failures > 0) {
  console.error(`\n${failures} validation failure(s).`);
  process.exit(1);
}
console.log('\nAll bank validations passed.');
