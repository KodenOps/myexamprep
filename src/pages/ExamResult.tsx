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
      <div className="page">
        <div className="card not-found-card">
          <EmptyState
            image="/mascots/newton.webp"
            title="We could not find that exam record."
            text="It may have been removed, or this device has a different set of records. Head back to the mock exam page to start a new one."
            action={
              <Link to="/exam" className="btn btn-primary">
                <ArrowLeft size={17} /> Back to mock exams
              </Link>
            }
          />
        </div>
      </div>
    );
  }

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
    <div className="page result-page">
      <header className="page-header">
        <Link to="/exam" className="back-link">
          <ArrowLeft size={16} /> Mock exams
        </Link>
        <span className="eyebrow">Mock exam result</span>
        <h1>{grade.title}</h1>
        <p>
          {humanDayLong(attempt.date)} · {attempt.subjects.map((subject) => SUBJECTS[subject].shortName).join(' · ')}
        </p>
      </header>

      <section className="result-hero">
        {pct >= 50 ? <Confetti count={42} /> : null}
        <div className="result-hero-copy">
          <span className="result-hero-kicker">JAMB-STYLE ESTIMATE</span>
          <div className="result-score">
            {attempt.scaledScore}
            <span>/400</span>
          </div>
          <p className="result-raw">
            Raw score: <strong>{attempt.rawScore}/{attempt.total}</strong> · Time used:{' '}
            <strong>{formatClock(attempt.durationSeconds)}</strong>
          </p>
          <div className="result-badges">
            <span className="result-badge">{grade.label}</span>
            <span className="result-badge ghost">{pct}% correct</span>
          </div>
          <p className="result-copy light">{grade.message}</p>
        </div>
        <div className="result-hero-art">
          <Avatar id={profile.avatar} size={164} />
          <span className="result-quote">{pct >= 50 ? 'You did the work. Own it!' : 'Progress over perfection.'}</span>
        </div>
      </section>

      <section className="breakdown-grid" aria-label="Score by subject">
        {attempt.perSubject.map((item) => {
          const meta = SUBJECTS[item.subject];
          return (
            <article className="card breakdown-card" key={item.subject}>
              <div className="breakdown-top">
                <Avatar id={meta.mascot} size={42} />
                <div className="breakdown-name">
                  <span>{meta.shortName}</span>
                  <strong>{item.scaled}/100</strong>
                </div>
              </div>
              <ProgressBar value={item.scaled} color={meta.deep} />
              <p>
                {item.correct} of {item.total} correct
              </p>
            </article>
          );
        })}
      </section>

      <section className="card review-card">
        <div className="section-head">
          <div>
            <span className="mini-kicker">
              <ListChecks size={15} /> Answer review
            </span>
            <h2>
              {missedCount > 0
                ? `${missedCount} question${missedCount === 1 ? '' : 's'} to learn from`
                : 'Clean sweep! Nothing missed.'}
            </h2>
          </div>
          <button type="button" className="btn btn-sm btn-paper" onClick={() => setShowAll((value) => !value)}>
            {showAll ? 'Show missed only' : `Show all ${attempt.total}`}
          </button>
        </div>

        <div className="review-toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Filter review by subject">
            <button
              type="button"
              className={`filter-tab ${subjectFilter === 'all' ? 'active' : ''}`}
              onClick={() => setSubjectFilter('all')}
            >
              All subjects
            </button>
            {attempt.subjects.map((subject) => (
              <button
                key={subject}
                type="button"
                className={`filter-tab ${subjectFilter === subject ? 'active' : ''}`}
                onClick={() => setSubjectFilter(subject)}
              >
                {SUBJECTS[subject].shortName}
              </button>
            ))}
          </div>
          <span className="review-count">
            Showing {visibleEntries.length} of {entries.length}
          </span>
        </div>

        {visibleEntries.length === 0 ? (
          <div className="review-empty">
            <CheckCircle2 size={26} />
            <p>
              {showAll
                ? 'No questions match this filter.'
                : 'No missed questions here. Toggle “Show all” to revisit every question in this section.'}
            </p>
          </div>
        ) : (
          <div className="review-list">
            {visibleEntries.map(({ answer, question, number }) => {
              const stateClass = answer.selected === null ? 'skipped' : answer.correct ? 'correct' : 'wrong';
              const meta = SUBJECTS[question.subject];
              return (
                <details className="review-item" key={question.id}>
                  <summary>
                    <span className={`review-badge ${stateClass}`}>
                      {answer.correct ? <Check size={15} strokeWidth={3} /> : answer.selected === null ? <Circle size={13} /> : <X size={15} strokeWidth={3} />}
                    </span>
                    <span className="review-summary-text">
                      <strong>{question.prompt}</strong>
                      <small>
                        Q{number} · {meta.shortName} · {question.topic}
                        {answer.selected === null ? ' · Skipped' : answer.correct ? ' · Correct' : ' · Missed'}
                      </small>
                    </span>
                    <ChevronDown size={18} className="review-chevron" />
                  </summary>
                  <div className="review-body">
                    <QuestionImage question={question} compact />
                    {question.options.map((option, optionIndex) => {
                      let className = 'review-option';
                      if (optionIndex === question.answer) className += ' correct-answer';
                      if (optionIndex === answer.selected && !answer.correct) className += ' picked-wrong';
                      return (
                        <div className={className} key={optionIndex}>
                          <span className="review-opt-letter">{String.fromCharCode(65 + optionIndex)}</span>
                          <span>
                            {option}
                            {optionIndex === answer.selected ? '  (your choice)' : ''}
                            {optionIndex === question.answer ? '  ✓ correct' : ''}
                          </span>
                        </div>
                      );
                    })}
                    {answer.selected === null ? (
                      <p className="review-skipped-note">You skipped this question in the exam.</p>
                    ) : null}
                    <p className="review-explanation">
                      <strong>Why {String.fromCharCode(65 + question.answer)} is right:</strong> {question.explanation}
                    </p>
                  </div>
                </details>
              );
            })}
          </div>
        )}
      </section>

      <div className="result-actions">
        <Link to="/exam" className="btn btn-primary">
          <RotateCcw size={17} /> Sit another mock
        </Link>
        <Link to="/learn" className="btn btn-paper">
          <BookOpen size={17} /> Log what to review
        </Link>
        <Link to="/guidelines" className="btn btn-paper">
          <Library size={17} /> Guidelines & Syllabus
        </Link>
      </div>

      <p className="result-disclaimer">
        <Info size={17} /> This is a practice estimate: each subject is scaled to 100 based on its section size, then added to a total out of 400. It is not an official JAMB score.
      </p>
    </div>
  );
}
