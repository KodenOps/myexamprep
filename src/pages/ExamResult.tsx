import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Info,
  Library,
  ListChecks,
  RotateCcw,
  X,
} from 'lucide-react';
import { QuestionImage } from '../components/QuestionImage';
import { Avatar, Confetti, EmptyState, ProgressBar } from '../components/ui';
import { QUESTION_MAP } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { formatClock, humanDayLong } from '../lib/date';
import { gradeForPercent, percent } from '../lib/stats';
import { badge, btn, card, eyebrow, howTime, miniKicker, page, pageHeader, pageSub, pageTitle, sectionHead, sectionTitle } from '../lib/ui';
import { useApp } from '../store/AppStore';
import type { SubjectId } from '../types';

export function ExamResult() {
  const { attemptId } = useParams();
  const { state } = useApp();
  const profile = state.profile!;
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [showAll, setShowAll] = useState(false);

  const attempt = state.examAttempts.find((item) => item.id === attemptId);

  if (!attempt) {
    return (
      <div className={page}>
        <div className={`${card} p-6`}>
          <EmptyState
            image="/mascots/newton.webp"
            title="We could not find that exam record."
            text="It may have been removed, or this device has a different set of records. Head back to the exam lobby to start a new one."
            action={
              <Link to="/exam" className={btn('primary')}>
                <ArrowLeft size={17} /> Back to exam lobby
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const single = attempt.mode === 'single' || attempt.subjects.length === 1;
  const pct = percent(attempt.rawScore, attempt.total);
  const grade = gradeForPercent(pct);
  const missedCount = attempt.answers.filter((answer) => !answer.correct).length;

  const entries = attempt.answers
    .map((answer, index) => {
      const question = QUESTION_MAP.get(answer.questionId);
      return question ? { answer, question, number: index + 1 } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const visibleEntries = entries.filter(({ answer, question }) => {
    const subjectMatch = subjectFilter === 'all' || question.subject === subjectFilter;
    const resultMatch = showAll || !answer.correct;
    return subjectMatch && resultMatch;
  });

  return (
    <div className={page}>
      <header className={pageHeader}>
        <Link to="/exam" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-link hover:underline">
          <ArrowLeft size={16} /> Exam lobby
        </Link>
        <div className="mt-3">
          <span className={eyebrow}>{single ? 'Subject exam result' : 'Full exam result'}</span>
        </div>
        <h1 className={pageTitle}>{grade.title}</h1>
        <p className={pageSub}>
          {humanDayLong(attempt.date)} · {attempt.subjects.map((subject) => SUBJECTS[subject].shortName).join(' · ')}
        </p>
      </header>

      <section className="relative overflow-hidden rounded-[26px] border-2 border-ink bg-paper p-5 shadow-hard-lg sm:p-7">
        {pct >= 50 ? <Confetti count={42} /> : null}
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-6">
          <div className="w-full min-w-0 sm:flex-1">
            <span className="text-[0.72rem] font-black uppercase tracking-[0.13em] text-link">
              {single ? 'SCORE OUT OF 100' : 'JAMB-STYLE ESTIMATE'}
            </span>
            <div className="mt-1 flex items-end font-display text-[clamp(3.2rem,8vw,5.5rem)] font-bold leading-none text-ink">
              {attempt.scaledScore}
              <span className="mb-1.5 text-[clamp(1.3rem,3vw,2rem)] font-semibold text-ink-soft">/{single ? '100' : '400'}</span>
            </div>
            <p className="mt-2 text-base font-bold text-ink-soft">
              Raw score: <strong className="text-ink">{attempt.rawScore}/{attempt.total}</strong> · Time used:{' '}
              <strong className="text-ink">{formatClock(attempt.durationSeconds)}</strong>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border-2 border-ink bg-lime px-3 py-1 font-display text-sm font-semibold text-on-accent">
                {grade.label}
              </span>
              <span className={badge}>{pct}% correct</span>
              <span className={badge}>{single ? 'Single subject' : 'Full exam'}</span>
            </div>
            <p className="mt-3 max-w-[560px] text-[0.98rem] font-medium leading-normal text-ink-soft">{grade.message}</p>
          </div>
          <div className="flex shrink-0 flex-col items-center gap-2">
            <Avatar id={profile.avatar} size={148} />
            <span className="max-w-[170px] text-center font-display text-sm font-semibold text-ink-soft">
              {pct >= 50 ? 'You did the work. Own it!' : 'Progress over perfection.'}
            </span>
          </div>
        </div>
      </section>

      <section className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Score by subject">
        {attempt.perSubject.map((item) => {
          const meta = SUBJECTS[item.subject];
          return (
            <article className={`${card} p-4`} key={item.subject}>
              <div className="flex items-center gap-2.5">
                <Avatar id={meta.mascot} size={42} />
                <div className="min-w-0 flex-1">
                  <span className="block font-display text-sm font-semibold text-ink-soft">{meta.shortName}</span>
                  <strong className="block font-display text-xl font-bold text-ink">{item.scaled}/100</strong>
                </div>
              </div>
              <ProgressBar className="mt-3" value={item.scaled} color={meta.deep} />
              <p className="mt-2 text-sm font-bold text-ink-soft">
                {item.correct} of {item.total} correct
              </p>
            </article>
          );
        })}
      </section>

      <section className={`${card} mt-5 p-5 sm:p-6`}>
        <div className={sectionHead}>
          <div>
            <span className={miniKicker}>
              <ListChecks size={15} /> Answer review
            </span>
            <h2 className={sectionTitle}>
              {missedCount > 0
                ? `${missedCount} question${missedCount === 1 ? '' : 's'} to learn from`
                : 'Clean sweep! Nothing missed.'}
            </h2>
          </div>
          <button type="button" className={btn('paper', 'sm')} onClick={() => setShowAll((value) => !value)}>
            {showAll ? 'Show missed only' : `Show all ${attempt.total}`}
          </button>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter review by subject">
            <button
              type="button"
              className={`rounded-full border-2 px-3 py-1.5 text-sm font-extrabold transition-colors ${
                subjectFilter === 'all'
                  ? 'border-ink bg-primary text-on-primary'
                  : 'border-line bg-surface-soft text-ink hover:border-ink'
              }`}
              onClick={() => setSubjectFilter('all')}
            >
              All subjects
            </button>
            {attempt.subjects.map((subject) => (
              <button
                key={subject}
                type="button"
                className={`rounded-full border-2 px-3 py-1.5 text-sm font-extrabold transition-colors ${
                  subjectFilter === subject
                    ? 'border-ink bg-primary text-on-primary'
                    : 'border-line bg-surface-soft text-ink hover:border-ink'
                }`}
                onClick={() => setSubjectFilter(subject)}
              >
                {SUBJECTS[subject].shortName}
              </button>
            ))}
          </div>
          <span className={howTime}>
            Showing {visibleEntries.length} of {entries.length}
          </span>
        </div>

        {visibleEntries.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-line bg-surface-soft p-6 text-center">
            <CheckCircle2 size={26} className="text-success" />
            <p className="text-sm font-bold text-ink-soft">
              {showAll
                ? 'No questions match this filter.'
                : 'No missed questions here. Toggle “Show all” to revisit every question in this section.'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {visibleEntries.map(({ answer, question, number }) => {
              const stateClass = answer.selected === null ? 'skipped' : answer.correct ? 'correct' : 'wrong';
              const meta = SUBJECTS[question.subject];
              return (
                <details
                  className="group overflow-hidden rounded-2xl border-2 border-ink bg-surface-soft"
                  key={question.id}
                >
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-3.5 py-3 [&::-webkit-details-marker]:hidden">
                    <span
                      className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ink ${
                        stateClass === 'correct'
                          ? 'bg-success text-on-success'
                          : stateClass === 'wrong'
                            ? 'bg-danger text-on-danger'
                            : 'bg-surface-muted text-ink'
                      }`}
                    >
                      {answer.correct ? <Check size={15} strokeWidth={3} /> : answer.selected === null ? <Circle size={13} /> : <X size={15} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block text-[0.95rem] font-bold leading-snug text-ink">{question.prompt}</strong>
                      <small className="mt-0.5 block text-[0.78rem] font-bold text-ink-soft">
                        Q{number} · {meta.shortName} · {question.topic}
                        {answer.selected === null ? ' · Skipped' : answer.correct ? ' · Correct' : ' · Missed'}
                      </small>
                    </span>
                    <ChevronDown size={18} className="shrink-0 text-ink-soft transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="border-t-2 border-line bg-paper p-4">
                    <QuestionImage question={question} compact />
                    <div className="mt-2 flex flex-col gap-2">
                      {question.options.map((option, optionIndex) => {
                        const isAnswer = optionIndex === question.answer;
                        const isPickedWrong = optionIndex === answer.selected && !answer.correct;
                        return (
                          <div
                            className={`flex items-start gap-2.5 rounded-xl border-2 px-3 py-2 text-sm font-semibold text-ink ${
                              isAnswer
                                ? 'border-success bg-success-soft'
                                : isPickedWrong
                                  ? 'border-danger bg-danger-soft'
                                  : 'border-line bg-surface-soft'
                            }`}
                            key={optionIndex}
                          >
                            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-paper font-display text-xs font-bold">
                              {String.fromCharCode(65 + optionIndex)}
                            </span>
                            <span>
                              {option}
                              {optionIndex === answer.selected ? '  (your choice)' : ''}
                              {isAnswer ? '  ✓ correct' : ''}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {answer.selected === null ? (
                      <p className="mt-2 text-sm font-bold text-warning">You skipped this question in the exam.</p>
                    ) : null}
                    <p className="mt-3 rounded-xl border-2 border-line bg-surface-soft p-3 text-sm font-semibold leading-normal text-ink">
                      <strong>Why {String.fromCharCode(65 + question.answer)} is right:</strong> {question.explanation}
                    </p>
                  </div>
                </details>
              );
            })}
          </div>
        )}
      </section>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <Link to="/exam" className={btn('primary')}>
          <RotateCcw size={17} /> Sit another exam
        </Link>
        <Link to="/learn" className={btn('paper')}>
          <BookOpen size={17} /> Log what to review
        </Link>
        <Link to="/guidelines" className={btn('paper')}>
          <Library size={17} /> Guidelines &amp; Syllabus
        </Link>
      </div>

      <p className="mt-4 flex items-start gap-2 text-sm font-bold leading-snug text-ink-soft">
        <Info size={17} className="mt-0.5 shrink-0" />
        {single
          ? 'This is a practice score: your mark is the percentage of correct answers in this subject, out of 100. It is not an official JAMB score.'
          : 'This is a practice estimate: each subject is scaled to 100 based on its section size, then added to a total out of 400. It is not an official JAMB score.'}
      </p>
    </div>
  );
}
