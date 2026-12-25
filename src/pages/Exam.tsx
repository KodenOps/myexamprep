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
  examDurationForSubjects,
} from '../data/subjects';
import { formatClock, formatTimer, humanDayFull } from '../lib/date';
import { gradeForPercent, overallStats, percent } from '../lib/stats';
import {
  badge,
  btn,
  card,
  eyebrow,
  fieldLabel,
  howTime,
  iconBtn,
  miniKicker,
  modalBody,
  modalFoot,
  optionBase,
  optionLetter,
  optionSelected,
  page,
  pageHeader,
  pageSub,
  pageTitle,
  sectionHead,
  sectionTitle,
  textLink,
  topicChip,
} from '../lib/ui';
import { useApp } from '../store/AppStore';
import type { AnswerRecord, ExamMode, SubjectId } from '../types';

interface ExamSession {
  mode: ExamMode;
  subjects: SubjectId[];
  durationSeconds: number;
  questions: Question[];
}

export function Exam() {
  const { state, recordExamAttempt } = useApp();
  const { openProfile } = useShell();
  const navigate = useNavigate();
  const profile = state.profile!;
  const [session, setSession] = useState<ExamSession | null>(null);
  const [singleChoice, setSingleChoice] = useState<SubjectId>(profile.subjects[1] ?? profile.subjects[0]);
  const stats = useMemo(() => overallStats(state), [state]);

  const singleSubject = profile.subjects.includes(singleChoice)
    ? singleChoice
    : (profile.subjects[1] ?? profile.subjects[0]);

  const startFullExam = () => {
    const subjects: SubjectId[] = [...profile.subjects];
    setSession({
      mode: 'full',
      subjects,
      durationSeconds: examDurationForSubjects(subjects),
      questions: pickExamQuestions(subjects),
    });
  };

  const startSubjectExam = (subject: SubjectId) => {
    const subjects: SubjectId[] = [subject];
    setSession({
      mode: 'single',
      subjects,
      durationSeconds: examDurationForSubjects(subjects),
      questions: pickExamQuestions(subjects),
    });
  };

  const finishExam = useCallback(
    async (answers: AnswerRecord[], durationSeconds: number) => {
      if (!session) return;
      const attempt = await recordExamAttempt(
        session.mode,
        session.subjects,
        answers,
        durationSeconds,
      );
      navigate(`/exam/results/${attempt.id}`);
    },
    [navigate, recordExamAttempt, session],
  );

  if (session) {
    return (
      <ExamRunner
        mode={session.mode}
        questions={session.questions}
        subjects={session.subjects}
        durationSeconds={session.durationSeconds}
        onSubmit={finishExam}
        onExit={() => setSession(null)}
      />
    );
  }

  const records = [...state.examAttempts].reverse();
  const singleMeta = SUBJECTS[singleSubject];
  const singleQuestions = EXAM_QUESTIONS_BY_SUBJECT[singleSubject];
  const singleDuration = examDurationForSubjects([singleSubject]);

  return (
    <div className={page}>
      <header className={pageHeader}>
        <div>
          <span className={eyebrow}>Exam lobby</span>
          <h1 className={pageTitle}>Choose how you want to sit today.</h1>
          <p className={pageSub}>
            Sit the full JAMB-style paper, or test one subject under the same exam rules. The clock
            starts when you press start. No answers are shown until you submit.
          </p>
        </div>
      </header>

      <div className="mb-5 flex flex-wrap gap-2.5">
        <span className={`${chipLike}`}><ListChecks size={17} /> {EXAM_TOTAL_QUESTIONS} questions in a full paper</span>
        <span className={`${chipLike}`}><Clock size={17} /> 120 minutes full · subject time in single mode</span>
        <span className={`${chipLike}`}><CheckCircle2 size={17} /> Full answer review after submit</span>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className={`${card} p-5 sm:p-6`}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full border-2 border-ink bg-lime px-2.5 py-1 font-display text-xs font-bold text-on-accent">
              Mode 1
            </span>
            <span className={howTime}>Graded out of 400</span>
          </div>
          <span className={miniKicker}>Full exam</span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink">The complete JAMB-style mock.</h2>
          <p className="mt-2 text-[0.95rem] font-medium leading-normal text-ink-soft">
            60 English questions and 40 questions in each of your other three subjects. One timer, one
            paper, one final score.
          </p>

          <div className="mt-4 flex flex-col gap-2">
            {profile.subjects.map((subjectId, index) => {
              const meta = SUBJECTS[subjectId];
              return (
                <div
                  key={subjectId}
                  className="flex items-center gap-3 rounded-2xl border-2 border-line bg-surface-soft px-3 py-2"
                >
                  <Avatar id={meta.mascot} size={42} />
                  <div className="min-w-0 flex-1">
                    <h4 className="font-display text-[0.98rem] font-semibold text-ink">
                      {index + 1}. {meta.name}
                    </h4>
                    <p className="text-[0.78rem] font-semibold text-ink-soft">
                      {EXAM_QUESTIONS_BY_SUBJECT[subjectId]} Qs · {subjectQuestionCount(subjectId)} in bank
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-line pt-3 text-sm font-bold text-ink">
            <span>Total</span>
            <strong>{EXAM_TOTAL_QUESTIONS} questions</strong>
            <strong>{formatClock(EXAM_DURATION_SECONDS)}</strong>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button type="button" className={btn('primary', 'lg', true)} onClick={startFullExam}>
              <Timer size={20} /> Start full exam
            </button>
          </div>
          <p className="mt-2.5 text-center text-[0.82rem] font-bold leading-snug text-ink-soft">
            The timer starts right away. Your paper and full answer review are saved when you submit.
          </p>
        </section>

        <section className={`${card} p-5 sm:p-6`}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full border-2 border-ink bg-yellow px-2.5 py-1 font-display text-xs font-bold text-on-accent">
              Mode 2
            </span>
            <span className={howTime}>Graded out of 100%</span>
          </div>
          <span className={miniKicker}>One subject</span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink">Focus on one subject only.</h2>
          <p className="mt-2 text-[0.95rem] font-medium leading-normal text-ink-soft">
            Same exam conditions as the full mock: question map, flags, no feedback, and automatic
            submit when time runs out. Your score is a percentage out of 100%.
          </p>

          <div className="mt-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className={fieldLabel}>Pick one subject</span>
              <button type="button" className={`${textLink} border-0 bg-transparent p-0`} onClick={openProfile}>
                <Pencil size={14} /> Edit subjects
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Choose one subject">
              {profile.subjects.map((subjectId) => {
                const meta = SUBJECTS[subjectId];
                const selected = singleSubject === subjectId;
                return (
                  <button
                    key={subjectId}
                    type="button"
                    className={`flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-left transition-[transform,box-shadow] duration-150 ${
                      selected
                        ? 'border-ink bg-primary-soft shadow-hard-sm'
                        : 'border-border-soft bg-surface-soft hover:-translate-y-0.5 hover:border-ink'
                    }`}
                    onClick={() => setSingleChoice(subjectId)}
                    aria-pressed={selected}
                  >
                    <Avatar id={meta.mascot} size={38} />
                    <span className="min-w-0 flex-1">
                      <strong className="block font-display text-[0.95rem] font-semibold text-ink">
                        {meta.shortName}
                      </strong>
                      <small className="block text-[0.74rem] font-bold text-ink-soft">
                        {EXAM_QUESTIONS_BY_SUBJECT[subjectId]} Qs · {formatTimer(examDurationForSubjects([subjectId]))}
                      </small>
                    </span>
                    {selected ? (
                      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-primary text-on-primary">
                        <CheckCircle2 size={14} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 rounded-2xl border-2 border-line bg-surface-soft p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="font-display text-base font-semibold text-ink">{singleMeta.name}</strong>
              <span className={badge}>Score /100</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-ink-soft">
              {singleQuestions} questions · {formatClock(singleDuration)} on the clock · graded as a
              percentage out of 100%.
            </p>
            <button
              type="button"
              className={`${btn('primary', 'lg', true)} mt-3.5`}
              onClick={() => startSubjectExam(singleSubject)}
            >
              <Timer size={20} /> Start {singleMeta.shortName} exam
            </button>
          </div>
          <p className="mt-2.5 text-center text-[0.82rem] font-bold leading-snug text-ink-soft">
            English gives 60 questions. Other subjects give 40. Time is scaled from the 120-minute
            full paper.
          </p>
        </section>
      </div>

      <aside className={`${card} mt-5 p-5`}>
        <span className={miniKicker}>Read before you start</span>
        <h3 className="mt-1 font-display text-xl font-semibold text-ink">How the exam works</h3>
        <ul className="mt-3 grid gap-2.5 text-[0.93rem] font-semibold leading-snug text-ink-soft md:grid-cols-2">
          <li className="flex gap-2"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" /><span>Full exam: 60 English questions and 40 in each other subject, for 180 total. Single subject: 60 for English or 40 for other subjects.</span></li>
          <li className="flex gap-2"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" /><span>Use the question map to jump around. Flag anything you want to revisit.</span></li>
          <li className="flex gap-2"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" /><span>There is no feedback during the exam. All explanations come after you submit.</span></li>
          <li className="flex gap-2"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" /><span>When the timer hits zero, your paper submits automatically.</span></li>
          <li className="flex gap-2 md:col-span-2"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" /><span>The full exam is scaled to a 400-point JAMB-style estimate. A single subject exam is graded over 100%. Both are practice, not official scores.</span></li>
        </ul>
        <div className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-line bg-surface-soft p-3">
          <Avatar id="tobi" size={44} />
          <p className="text-sm font-semibold leading-snug text-ink-soft">
            &ldquo;Treat the timer like the real hall. Keep an eye on your flagged questions and never
            leave a blank if you can guess.&rdquo;
          </p>
        </div>
      </aside>

      <section className={`${card} mt-5 p-5 sm:p-6`}>
        <div className={sectionHead}>
          <div>
            <span className={miniKicker}>Your history</span>
            <h2 className={sectionTitle}>Exam records</h2>
          </div>
          <span className={howTime}>
            {stats.examsTaken > 0
              ? `${stats.examsTaken} exam${stats.examsTaken === 1 ? '' : 's'} · Best full mock ${stats.bestExam}/400`
              : 'No exams yet'}
          </span>
        </div>

        {records.length === 0 ? (
          <EmptyState
            image="/mascots/numi.webp"
            title="Your first exam result will land here."
            text={`Start with a full ${EXAM_TOTAL_QUESTIONS}-question paper or a one-subject exam. When you submit, you will see your score, a breakdown and every explanation.`}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {records.map((attempt) => {
              const single = attempt.mode === 'single' || attempt.subjects.length === 1;
              const grade = gradeForPercent(percent(attempt.rawScore, attempt.total));
              return (
                <Link
                  to={`/exam/results/${attempt.id}`}
                  key={attempt.id}
                  className="flex flex-col gap-3 rounded-[20px] border-2 border-ink bg-surface-soft p-3.5 transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-hard sm:flex-row sm:flex-nowrap sm:items-center sm:gap-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3 sm:flex-1">
                    <div className="min-w-[64px] shrink-0 text-center font-display text-2xl font-bold leading-none text-ink sm:min-w-[84px]">
                      {attempt.scaledScore}
                      <span className="text-sm font-semibold text-ink-soft">/{single ? '100' : '400'}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="font-display text-base font-semibold text-ink">
                          {humanDayFull(attempt.date)}
                        </strong>
                        <span className={badge}>{single ? 'Single subject' : 'Full exam'}</span>
                        <span className="text-xs font-extrabold text-ink-soft">{grade.label}</span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {attempt.subjects.map((subject) => (
                          <SubjectChip key={subject} subject={subject} subtle />
                        ))}
                      </div>
                      <p className="mt-1.5 text-[0.82rem] font-bold text-ink-soft">
                        Raw score {attempt.rawScore}/{attempt.total} · {formatClock(attempt.durationSeconds)} used
                      </p>
                    </div>
                  </div>
                  <span className={`${textLink} shrink-0 self-end sm:ml-auto sm:self-auto`}>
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

const chipLike =
  'inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-sm font-extrabold text-ink shadow-[0_2px_0_var(--c-shadow)]';

function ExamRunner({
  mode,
  questions,
  subjects,
  durationSeconds,
  onSubmit,
  onExit,
}: {
  mode: ExamMode;
  questions: Question[];
  subjects: SubjectId[];
  durationSeconds: number;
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
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);

  const startedAtRef = useRef(Date.now());
  const deadlineRef = useRef(Date.now() + durationSeconds * 1000);
  const secondsLeftRef = useRef(durationSeconds);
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
    const elapsed = Math.min(durationSeconds, Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)));
    try {
      await onSubmit(records, elapsed);
    } catch (error) {
      submittedRef.current = false;
      setSubmitting(false);
      setSubmitError(error instanceof Error ? error.message : 'Could not save your exam. Try again.');
      setConfirm('submit');
    }
  }, [durationSeconds, onSubmit, questions]);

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
    <div className="fixed inset-0 z-50 flex flex-col bg-canvas text-ink">
      <header className="flex flex-wrap items-center justify-between gap-2.5 border-b-2 border-ink bg-paper px-3 py-2.5 sm:px-5">
        <div className="hidden items-center gap-2 sm:flex">
          <img src="/favicon.svg" alt="" width={30} height={30} className="size-[30px] rounded-[10px] border-2 border-ink" />
          <span className="font-display text-base font-bold text-ink">
            {mode === 'single' ? `${subjectMeta.shortName} Exam` : 'Full Mock Exam'}
          </span>
        </div>
        <div className="flex min-w-0 flex-col text-left sm:items-center">
          <strong className="truncate font-display text-sm font-semibold text-ink sm:text-base">
            {subjectMeta.name}
          </strong>
          <span className="text-xs font-bold text-ink-soft">
            Question {index + 1} of {total}
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-ink px-2.5 py-1.5 font-display text-sm font-bold ${
              timerWarning ? 'bg-danger-soft text-danger' : 'bg-surface-muted text-ink'
            }`}
            aria-label={`Time left ${formatTimer(secondsLeft)}`}
          >
            <Clock size={17} /> {formatTimer(secondsLeft)}
          </span>
          <button
            type="button"
            className={btn(flaggedCurrent ? 'yellow' : 'paper', 'sm')}
            onClick={toggleFlag}
            aria-pressed={flaggedCurrent}
          >
            <Flag size={16} fill={flaggedCurrent ? 'currentColor' : 'none'} />
            <span className="max-sm:hidden">{flaggedCurrent ? 'Flagged' : 'Flag'}</span>
          </button>
          <button type="button" className={`${btn('paper', 'sm')} lg:hidden`} onClick={() => setNavOpen(true)}>
            <Map size={16} /> <span className="max-sm:hidden">Map</span>
          </button>
          <button type="button" className={btn('primary', 'sm')} onClick={() => setConfirm('submit')}>
            Submit
          </button>
          <button type="button" className={btn('ghost', 'sm')} onClick={() => setConfirm('exit')}>
            Exit
          </button>
        </div>
      </header>

      <div className="h-2 w-full bg-surface-muted" aria-hidden="true">
        <span
          className="block h-full bg-primary transition-[width] duration-200"
          style={{ width: `${((index + 1) / total) * 100}%` }}
        />
      </div>

      <div className="flex min-h-0 flex-1">
        <main className="min-w-0 flex-1 overflow-y-auto px-4 pt-5 pb-8 sm:px-6" ref={mainRef}>
          <div className="mx-auto max-w-[860px] rounded-[26px] border-2 border-ink bg-paper p-4 shadow-hard-lg sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <span className="font-display text-lg font-semibold text-ink">
                Question {index + 1} <span className="text-ink-soft">/ {total}</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <SubjectChip subject={question.subject} />
                <span className={topicChip}>{question.topic}</span>
              </div>
            </div>

            <h2 className="mt-4 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">{question.prompt}</h2>
            <QuestionImage question={question} />

            <div className="mt-4 flex flex-col gap-2.5" role="group" aria-label="Answer options">
              {question.options.map((option, optionIndex) => {
                const selected = answers[index] === optionIndex;
                return (
                  <button
                    key={optionIndex}
                    type="button"
                    className={`${optionBase} ${selected ? optionSelected : ''}`}
                    onClick={() => selectOption(optionIndex)}
                    aria-pressed={selected}
                  >
                    <span className={`${optionLetter} ${selected ? 'bg-primary text-on-primary' : ''}`}>
                      {String.fromCharCode(65 + optionIndex)}
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <button type="button" className={btn('paper')} onClick={() => goTo(index - 1)} disabled={index === 0}>
                  <ChevronLeft size={18} /> Previous
                </button>
                {index < total - 1 ? (
                  <button type="button" className={btn('paper')} onClick={() => goTo(index + 1)}>
                    Next <ChevronRight size={18} />
                  </button>
                ) : (
                  <button type="button" className={btn('primary')} onClick={() => setConfirm('submit')}>
                    Review &amp; submit <CheckCircle2 size={18} />
                  </button>
                )}
              </div>
              <button
                type="button"
                className={btn('paper')}
                onClick={clearAnswer}
                disabled={answers[index] === null}
              >
                <RotateCcw size={16} /> Clear
              </button>
            </div>
          </div>
        </main>

        {navOpen ? (
          <div
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            onClick={() => setNavOpen(false)}
            aria-hidden="true"
          />
        ) : null}

        <aside
          className={`fixed inset-y-0 right-0 z-50 flex w-[min(88vw,340px)] flex-col border-l-2 border-ink bg-paper transition-transform duration-200 lg:static lg:z-auto lg:w-[330px] lg:translate-x-0 lg:transition-none ${
            navOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          aria-label="Question map"
        >
          <div className="border-b-2 border-line p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-ink">Question map</h3>
              <button
                type="button"
                className={`${iconBtn} size-9 rounded-xl lg:hidden`}
                aria-label="Close question map"
                onClick={() => setNavOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-3 text-xs font-bold text-ink-soft">
              <span className="inline-flex items-center gap-1.5">
                <i className="size-3 rounded-full border-[1.5px] border-ink bg-success" /> Answered
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="size-3 rounded-full border-[1.5px] border-ink bg-paper" /> Blank
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="size-3 rounded-full border-[1.5px] border-ink bg-yellow" /> Flagged
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 border-b-2 border-line p-3">
            {subjects.map((subjectId, sectionIndex) => {
              const meta = SUBJECTS[subjectId];
              const { start, end } = examSectionBounds(subjects, sectionIndex);
              const sectionAnswered = answers.slice(start, end).filter((answer) => answer !== null).length;
              const active = question.subject === subjectId;
              return (
                <button
                  key={subjectId}
                  type="button"
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1.5 text-xs font-extrabold transition-colors ${
                    active
                      ? 'border-ink bg-primary text-on-primary'
                      : 'border-line bg-surface-soft text-ink hover:border-ink'
                  }`}
                  onClick={() => goTo(start)}
                >
                  {meta.shortName} <span>{sectionAnswered}/{end - start}</span>
                </button>
              );
            })}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <div className="mb-2.5 text-xs font-extrabold uppercase tracking-wide text-ink-soft">
              {subjectMeta.name} · Q{sectionStart + 1}–{sectionEnd}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: sectionEnd - sectionStart }, (_, offset) => {
                const questionIndex = sectionStart + offset;
                const base =
                  'flex h-9 items-center justify-center rounded-[11px] border-2 border-ink font-display text-sm font-semibold transition-colors';
                let mapClass = `${base} bg-paper text-ink hover:bg-primary-soft`;
                if (questionIndex === index) {
                  mapClass = `${base} bg-primary text-on-primary ring-[3px] ring-primary ring-offset-2 ring-offset-paper`;
                } else if (flags.has(questionIndex)) {
                  mapClass = `${base} bg-yellow text-on-accent`;
                } else if (answers[questionIndex] !== null) {
                  mapClass = `${base} bg-success-soft text-ink`;
                }
                return (
                  <button
                    key={questionIndex}
                    type="button"
                    className={mapClass}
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

          <div className="border-t-2 border-line p-3.5">
            <button type="button" className={btn('paper', 'sm', true)} onClick={() => setConfirm('submit')}>
              Finish &amp; submit
            </button>
          </div>
        </aside>
      </div>

      <Modal open={confirm === 'submit'} onClose={() => setConfirm(null)} size="sm" label="Submit exam">
        <ModalHead
          title="Submit your exam?"
          subtitle="Your paper will be scored and saved to your records."
          onClose={() => setConfirm(null)}
        />
        <div className={modalBody}>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            {[
              { value: answeredCount, label: 'Answered' },
              { value: unansweredCount, label: 'Unanswered' },
              { value: flags.size, label: 'Flagged' },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border-2 border-line bg-surface-soft p-3">
                <strong className="block font-display text-2xl font-bold text-ink">{item.value}</strong>
                <span className="text-xs font-extrabold text-ink-soft">{item.label}</span>
              </div>
            ))}
          </div>
          {unansweredCount > 0 ? (
            <p className="rounded-2xl border-2 border-warning bg-warning-soft p-3 text-sm font-bold text-warning">
              You still have <strong>{unansweredCount}</strong> unanswered question{unansweredCount === 1 ? '' : 's'}. They will score zero.
            </p>
          ) : (
            <p className="rounded-2xl border-2 border-success bg-success-soft p-3 text-sm font-bold text-success">
              All {total} questions answered. Beautiful work.
            </p>
          )}
          {submitError ? <p className="rounded-2xl border-2 border-danger bg-danger-soft p-3 text-sm font-bold text-danger" role="alert">{submitError}</p> : null}
        </div>
        <div className={modalFoot}>
          <button type="button" className={btn('paper')} onClick={() => setConfirm(null)} disabled={submitting}>
            Keep writing
          </button>
          <button type="button" className={btn('primary')} onClick={() => void submitExam()} disabled={submitting}>
            {submitting ? 'Saving…' : <>Submit exam <CheckCircle2 size={18} /></>}
          </button>
        </div>
      </Modal>

      <Modal open={confirm === 'exit'} onClose={() => setConfirm(null)} size="sm" label="Leave exam">
        <ModalHead
          title="Leave this exam?"
          subtitle="Your answers will not be saved."
          onClose={() => setConfirm(null)}
        />
        <div className={modalBody}>
          <p className="rounded-2xl border-2 border-line bg-surface-soft p-3 text-sm font-bold text-ink">
            You have answered <strong>{answeredCount}</strong> of {total} questions. Leaving now discards this attempt.
          </p>
        </div>
        <div className={modalFoot}>
          <button type="button" className={btn('primary')} onClick={() => setConfirm(null)}>
            Keep writing <ArrowRight size={17} />
          </button>
          <button type="button" className={btn('paper')} onClick={onExit}>
            Leave exam
          </button>
        </div>
      </Modal>
    </div>
  );
}
