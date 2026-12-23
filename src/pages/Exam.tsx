import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  ListChecks,
  Map,
  Pencil,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react';
import { useShell } from '../components/AppShell';
import { QuestionImage } from '../components/QuestionImage';
import { Avatar, EmptyState, Modal, ModalHead, SubjectChip, lockBodyScroll, unlockBodyScroll } from '../components/ui';
import {
  examSectionBounds,
  pickExamQuestions,
  subjectQuestionCount,
  type Question,
} from '../data/questions';
import {
  EXAM_DURATION_SECONDS,
  EXAM_QUESTIONS_BY_SUBJECT,
  EXAM_TOTAL_QUESTIONS,
  SUBJECTS,
} from '../data/subjects';
import { formatClock, formatTimer, humanDayFull } from '../lib/date';
import { gradeForPercent, overallStats, percent } from '../lib/stats';
import { useApp } from '../store/AppStore';
import type { AnswerRecord, SubjectSelection } from '../types';

interface ExamSession {
  questions: Question[];
  subjects: SubjectSelection;
}

export function Exam() {
  const { state, recordExamAttempt } = useApp();
  const { openProfile } = useShell();
  const navigate = useNavigate();
  const profile = state.profile!;
  const [session, setSession] = useState<ExamSession | null>(null);
  const stats = useMemo(() => overallStats(state), [state]);

  const startExam = () => {
    setSession({
      questions: pickExamQuestions(profile.subjects),
      subjects: profile.subjects,
    });
  };

  const finishExam = useCallback(
    async (answers: AnswerRecord[], durationSeconds: number) => {
      if (!session) return;
      const attempt = await recordExamAttempt(session.subjects, answers, durationSeconds);
      navigate(`/exam/results/${attempt.id}`);
    },
    [navigate, recordExamAttempt, session],
  );

  if (session) {
    return (
      <ExamRunner
        questions={session.questions}
        subjects={session.subjects}
        onSubmit={finishExam}
        onExit={() => setSession(null)}
      />
    );
  }

  const records = [...state.examAttempts].reverse();

  return (
    <div className="page exam-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">Mock exam</span>
          <h1>Sit a full JAMB-style mock.</h1>
          <p>60 English questions, 40 in each of your other subjects, and two hours on the clock. No answers are revealed until you submit.</p>
        </div>
      </header>

      <div className="exam-info-banner">
        <span className="exam-info-item"><ListChecks size={19} /> {EXAM_TOTAL_QUESTIONS} questions</span>
        <span className="exam-info-item"><Clock size={19} /> 120 minutes</span>
        <span className="exam-info-item"><Timer size={19} /> 60 English + 40 each</span>
        <span className="exam-info-item"><CheckCircle2 size={19} /> Full answer review</span>
      </div>

      <div className="exam-setup-grid">
        <section className="card exam-subjects-card">
          <div className="section-head">
            <div>
              <span className="mini-kicker">Your paper</span>
              <h2>60 English + 40 questions in each other subject.</h2>
            </div>
            <button type="button" className="btn btn-sm btn-paper" onClick={openProfile}>
              <Pencil size={15} /> Edit subjects
            </button>
          </div>

          <div className="exam-subject-list">
            {profile.subjects.map((subjectId, index) => {
              const meta = SUBJECTS[subjectId];
              return (
                <div className="exam-subject-row" key={subjectId}>
                  <Avatar id={meta.mascot} size={52} />
                  <div className="exam-subject-info">
                    <h4>
                      {index + 1}. {meta.name}
                    </h4>
                    <p>{meta.mascotName}: {meta.blurb}</p>
                  </div>
                  <span className="exam-qcount">{EXAM_QUESTIONS_BY_SUBJECT[subjectId]} Qs · {subjectQuestionCount(subjectId)} in bank</span>
                </div>
              );
            })}
          </div>

          <div className="exam-total-row">
            <span>Total</span>
            <strong>{EXAM_TOTAL_QUESTIONS} questions</strong>
            <span aria-hidden="true">•</span>
            <strong>120 minutes</strong>
          </div>

          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={startExam}>
            <Timer size={20} /> Start mock exam
          </button>
          <p className="form-note">
            The timer starts right away. Your paper and full answer review are saved when you submit.
          </p>
        </section>

        <aside className="exam-rules-card">
          <span className="mini-kicker">Read before you start</span>
          <h3>How the mock works</h3>
          <ul className="rule-list">
            <li><span><CheckCircle2 size={18} /></span>English has 60 questions; each of your other three subjects has 40.</li>
            <li><span><CheckCircle2 size={18} /></span>Use the question map to jump around. Flag anything you want to revisit.</li>
            <li><span><CheckCircle2 size={18} /></span>There is no feedback during the exam. All explanations come after you submit.</li>
            <li><span><CheckCircle2 size={18} /></span>When the timer hits zero, your paper submits automatically.</li>
            <li><span><CheckCircle2 size={18} /></span>Your raw score is scaled per subject to a 400-point JAMB-style estimate. It is practice, not an official score.</li>
          </ul>
          <div className="tip-from">
            <Avatar id="tobi" size={48} />
            <p>&ldquo;Treat the timer like the real hall. You have about 40 seconds per question, so keep an eye on your flagged ones.&rdquo;</p>
          </div>
        </aside>
      </div>

      <section className="card records-card">
        <div className="section-head">
          <div>
            <span className="mini-kicker">Your history</span>
            <h2>Exam records</h2>
          </div>
          <span className="how-time">
            {stats.examsTaken > 0 ? `${stats.examsTaken} mock${stats.examsTaken === 1 ? '' : 's'} · Best ${stats.bestExam}/400` : 'No mocks yet'}
          </span>
        </div>

        {records.length === 0 ? (
          <EmptyState
            image="/mascots/numi.webp"
            title="Your first mock result will land here."
            text={`Start with a full ${EXAM_TOTAL_QUESTIONS}-question paper. When you submit, you will see your score out of 400, a subject-by-subject breakdown and every explanation.`}
          />
        ) : (
          <div className="exam-record-list">
            {records.map((attempt) => {
              const grade = gradeForPercent(percent(attempt.rawScore, attempt.total));
              return (
                <Link to={`/exam/results/${attempt.id}`} className="exam-record" key={attempt.id}>
                  <div className="exam-record-score">
                    {attempt.scaledScore}
                    <span>/400</span>
                  </div>
                  <div className="exam-record-meta">
                    <div className="exam-record-top">
                      <strong>{humanDayFull(attempt.date)}</strong>
                      <span className={`record-grade tone-${grade.tone}`}>{grade.label}</span>
                    </div>
                    <div className="exam-record-subjects">
                      {attempt.subjects.map((subject) => (
                        <SubjectChip key={subject} subject={subject} subtle />
                      ))}
                    </div>
                    <p>
                      Raw score {attempt.rawScore}/{attempt.total} · {formatClock(attempt.durationSeconds)} used
                    </p>
                  </div>
                  <span className="text-link exam-record-link">
                    Review answers <ChevronRight size={16} />
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function ExamRunner({
  questions,
  subjects,
  onSubmit,
  onExit,
}: {
  questions: Question[];
  subjects: SubjectSelection;
  onSubmit: (answers: AnswerRecord[], durationSeconds: number) => Promise<void>;
  onExit: () => void;
}) {
  const total = questions.length;
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array.from({ length: total }, () => null));
  const [flags, setFlags] = useState<Set<number>>(() => new Set());
  const [index, setIndex] = useState(0);
  const [navOpen, setNavOpen] = useState(false);
  const [confirm, setConfirm] = useState<'submit' | 'exit' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);

  const startedAtRef = useRef(Date.now());
  const deadlineRef = useRef(Date.now() + EXAM_DURATION_SECONDS * 1000);
  const secondsLeftRef = useRef(EXAM_DURATION_SECONDS);
  const answersRef = useRef(answers);
  const submittedRef = useRef(false);
  const mainRef = useRef<HTMLElement | null>(null);

  const question = questions[index];
  const subjectMeta = SUBJECTS[question.subject];
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const unansweredCount = total - answeredCount;
  const flaggedCurrent = flags.has(index);

  const submitExam = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setSubmitError('');
    const records: AnswerRecord[] = questions.map((item, questionIndex) => {
      const selected = answersRef.current[questionIndex];
      return {
        questionId: item.id,
        selected,
        correct: selected !== null && selected === item.answer,
      };
    });
    const elapsed = Math.min(EXAM_DURATION_SECONDS, Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)));
    try {
      await onSubmit(records, elapsed);
    } catch (error) {
      submittedRef.current = false;
      setSubmitting(false);
      setSubmitError(error instanceof Error ? error.message : 'Could not save your exam. Try again.');
      setConfirm('submit');
    }
  }, [onSubmit, questions]);

  const submitRef = useRef<() => void>(() => {});
  useEffect(() => {
    submitRef.current = () => {
      void submitExam();
    };
  }, [submitExam]);

  // Countdown. Auto-submits when time runs out.
  useEffect(() => {
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      secondsLeftRef.current = remaining;
      setSecondsLeft(remaining);
      if (remaining <= 0 && !submittedRef.current) {
        window.clearInterval(timer);
        submitRef.current();
      }
    };
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, []);

  // Lock page scroll and warn before leaving by reload while the exam is live.
  useEffect(() => {
    lockBodyScroll();
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!submittedRef.current) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      unlockBodyScroll();
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, []);

  const scrollTop = () => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  };

  const goTo = (nextIndex: number) => {
    const safe = Math.max(0, Math.min(total - 1, nextIndex));
    setIndex(safe);
    setNavOpen(false);
    scrollTop();
  };

  const selectOption = (optionIndex: number) => {
    setAnswers((previous) => {
      const next = [...previous];
      next[index] = optionIndex;
      answersRef.current = next;
      return next;
    });
  };

  const clearAnswer = () => {
    setAnswers((previous) => {
      const next = [...previous];
      next[index] = null;
      answersRef.current = next;
      return next;
    });
  };

  const toggleFlag = () => {
    setFlags((previous) => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const currentSectionIndex = subjects.indexOf(question.subject);
  const { start: sectionStart, end: sectionEnd } = examSectionBounds(subjects, currentSectionIndex);
  const timerWarning = secondsLeft <= 300;

  return (
    <div className="exam-runner">
      <header className="exam-header">
        <div className="exam-brand">
          <img src="/favicon.svg" alt="" width={30} height={30} />
          <span>Mock Exam</span>
        </div>
        <div className="exam-section-label">
          <strong>{subjectMeta.name}</strong>
          <span>
            Question {index + 1} of {total}
          </span>
        </div>
        <div className="exam-header-actions">
          <span className={`exam-timer ${timerWarning ? 'warning' : ''}`} aria-label={`Time left ${formatTimer(secondsLeft)}`}>
            <Clock size={17} /> {formatTimer(secondsLeft)}
          </span>
          <button
            type="button"
            className={`btn btn-sm btn-paper flag-toggle ${flaggedCurrent ? 'active' : ''}`}
            onClick={toggleFlag}
            aria-pressed={flaggedCurrent}
          >
            <Flag size={16} fill={flaggedCurrent ? 'currentColor' : 'none'} />
            <span className="btn-label-wide">{flaggedCurrent ? 'Flagged' : 'Flag'}</span>
          </button>
          <button type="button" className="btn btn-sm btn-paper exam-mobile-map-btn" onClick={() => setNavOpen(true)}>
            <Map size={16} /> <span className="btn-label-wide">Map</span>
          </button>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => setConfirm('submit')}>
            Submit
          </button>
          <button type="button" className="btn btn-sm btn-ghost exam-exit-btn" onClick={() => setConfirm('exit')}>
            Exit
          </button>
        </div>
      </header>

      <div className="exam-progress" aria-hidden="true">
        <span style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      <div className="exam-body">
        <main className="exam-main" ref={mainRef}>
          <div className="exam-question-card">
            <div className="exam-q-top">
              <span className="exam-q-number">
                Question {index + 1} <span>/ {total}</span>
              </span>
              <div className="exam-q-chips">
                <SubjectChip subject={question.subject} />
                <span className="topic-chip">{question.topic}</span>
              </div>
            </div>

            <h2 className="exam-question-text">{question.prompt}</h2>
            <QuestionImage question={question} />

            <div className="exam-options" role="group" aria-label="Answer options">
              {question.options.map((option, optionIndex) => (
                <button
                  key={optionIndex}
                  type="button"
                  className={`exam-option ${answers[index] === optionIndex ? 'selected' : ''}`}
                  onClick={() => selectOption(optionIndex)}
                  aria-pressed={answers[index] === optionIndex}
                >
                  <span className="option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                  <span>{option}</span>
                </button>
              ))}
            </div>

            <div className="exam-nav-buttons">
              <div className="exam-nav-left">
                <button type="button" className="btn btn-paper" onClick={() => goTo(index - 1)} disabled={index === 0}>
                  <ChevronLeft size={18} /> Previous
                </button>
                {index < total - 1 ? (
                  <button type="button" className="btn btn-paper" onClick={() => goTo(index + 1)}>
                    Next <ChevronRight size={18} />
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary" onClick={() => setConfirm('submit')}>
                    Review &amp; submit <CheckCircle2 size={18} />
                  </button>
                )}
              </div>
              <button type="button" className="btn btn-paper clear-btn" onClick={clearAnswer} disabled={answers[index] === null}>
                <RotateCcw size={16} /> Clear
              </button>
            </div>
          </div>
        </main>

        {navOpen ? <div className="exam-backdrop" onClick={() => setNavOpen(false)} aria-hidden="true" /> : null}

        <aside className={`exam-side ${navOpen ? 'open' : ''}`} aria-label="Question map">
          <div className="exam-side-head">
            <div className="exam-side-title-row">
              <h3>Question map</h3>
              <button type="button" className="icon-btn exam-side-close" aria-label="Close question map" onClick={() => setNavOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="exam-legend">
              <span><i className="legend-dot answered" /> Answered</span>
              <span><i className="legend-dot" /> Blank</span>
              <span><i className="legend-dot flagged" /> Flagged</span>
            </div>
          </div>

          <div className="exam-section-tabs">
            {subjects.map((subjectId, sectionIndex) => {
              const meta = SUBJECTS[subjectId];
              const { start, end } = examSectionBounds(subjects, sectionIndex);
              const sectionAnswered = answers.slice(start, end).filter((answer) => answer !== null).length;
              return (
                <button
                  key={subjectId}
                  type="button"
                  className={`exam-section-tab ${question.subject === subjectId ? 'active' : ''}`}
                  onClick={() => goTo(start)}
                >
                  {meta.shortName} <span>{sectionAnswered}/{end - start}</span>
                </button>
              );
            })}
          </div>

          <div className="exam-map-scroll">
            <div className="exam-map-title">
              {subjectMeta.name} · Q{sectionStart + 1}–{sectionEnd}
            </div>
            <div className="exam-map-grid">
              {Array.from({ length: sectionEnd - sectionStart }, (_, offset) => {
                const questionIndex = sectionStart + offset;
                let className = 'map-btn';
                if (answers[questionIndex] !== null) className += ' answered';
                if (flags.has(questionIndex)) className += ' flagged';
                if (questionIndex === index) className += ' current';
                return (
                  <button
                    key={questionIndex}
                    type="button"
                    className={className}
                    onClick={() => goTo(questionIndex)}
                    aria-label={`Question ${questionIndex + 1}${answers[questionIndex] !== null ? ', answered' : ', blank'}${flags.has(questionIndex) ? ', flagged' : ''}`}
                    aria-current={questionIndex === index ? 'true' : undefined}
                  >
                    {questionIndex + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="exam-side-foot">
            <button type="button" className="btn btn-paper btn-sm btn-block" onClick={() => setConfirm('submit')}>
              Finish &amp; submit
            </button>
          </div>
        </aside>
      </div>

      <Modal open={confirm === 'submit'} onClose={() => setConfirm(null)} size="sm" label="Submit mock exam">
        <ModalHead
          title="Submit your mock exam?"
          subtitle="Your paper will be scored and saved to your records."
          onClose={() => setConfirm(null)}
        />
        <div className="modal-body confirm-body">
          <div className="confirm-stats">
            <div>
              <strong>{answeredCount}</strong>
              <span>Answered</span>
            </div>
            <div>
              <strong>{unansweredCount}</strong>
              <span>Unanswered</span>
            </div>
            <div>
              <strong>{flags.size}</strong>
              <span>Flagged</span>
            </div>
          </div>
          {unansweredCount > 0 ? (
            <p className="confirm-note">
              You still have <strong>{unansweredCount}</strong> unanswered question{unansweredCount === 1 ? '' : 's'}. They will score zero.
            </p>
          ) : (
            <p className="confirm-note good">All {total} questions answered. Beautiful work.</p>
          )}
          {submitError ? <p className="form-error" role="alert">{submitError}</p> : null}
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn-paper" onClick={() => setConfirm(null)} disabled={submitting}>
            Keep writing
          </button>
          <button type="button" className="btn btn-primary" onClick={() => void submitExam()} disabled={submitting}>
            {submitting ? 'Saving…' : <>Submit exam <CheckCircle2 size={18} /></>}
          </button>
        </div>
      </Modal>

      <Modal open={confirm === 'exit'} onClose={() => setConfirm(null)} size="sm" label="Leave mock exam">
        <ModalHead
          title="Leave this mock exam?"
          subtitle="Your answers will not be saved."
          onClose={() => setConfirm(null)}
        />
        <div className="modal-body confirm-body">
          <p className="confirm-note">
            You have answered <strong>{answeredCount}</strong> of {total} questions. Leaving now discards this attempt.
          </p>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn-primary" onClick={() => setConfirm(null)}>
            Keep writing <ArrowRight size={17} />
          </button>
          <button type="button" className="btn btn-paper" onClick={onExit}>
            Leave exam
          </button>
        </div>
      </Modal>
    </div>
  );
}
