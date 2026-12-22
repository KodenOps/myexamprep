import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { QUESTION_BANK, BANK_BY_SUBJECT, BANK_BY_TOPIC } from '../src/data/questions/index';
import { SUBJECTS, SUBJECT_IDS, SUBJECT_LIST } from '../src/data/subjects';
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
}

console.log('Question bank');
console.log('=============');
for (const meta of SUBJECT_LIST) {
  const questions = BANK_BY_SUBJECT[meta.id];
  console.log(`${meta.name.padEnd(22)} ${String(questions.length).padStart(3)} questions`);
  if (questions.length < 60) fail(`${meta.id} has only ${questions.length} questions; exam needs 60`);
  for (const topic of meta.topics) {
    const count = BANK_BY_TOPIC.get(`${meta.id}::${topic}`)?.length ?? 0;
    console.log(`   - ${topic.padEnd(32)} ${String(count).padStart(2)}`);
    if (count < 5) fail(`${meta.id} / ${topic} has only ${count}; topic check needs 5`);
  }
}
console.log(`TOTAL: ${QUESTION_BANK.length} questions`);

if (QUESTION_BANK.length <= 400) fail('bank must contain more than 400 questions');

// Simulate 25 exam builds and 25 daily quizzes with different random orders.
const subjects: SubjectSelection = ['english', 'mathematics', 'physics', 'biology'];
for (let run = 0; run < 25; run += 1) {
  const exam = pickExamQuestions(subjects);
  if (exam.length !== 240) fail(`exam run ${run} returned ${exam.length} questions`);
  for (const subject of subjects) {
    const count = exam.filter((q) => q.subject === subject).length;
    if (count !== 60) fail(`exam run ${run}: ${subject} got ${count} questions`);
  }
  if (new Set(exam.map((q) => q.id)).size !== 240) fail(`exam run ${run} contains repeated questions`);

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
