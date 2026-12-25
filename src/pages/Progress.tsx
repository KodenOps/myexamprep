import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Flame,
  Layers,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { useShell } from '../components/AppShell';
import { Avatar, EmptyState, ProgressBar } from '../components/ui';
import { SUBJECTS } from '../data/subjects';
import { subjectQuestionCount } from '../data/questions';
import { dayKey, formatClock, humanDayFull, parseDayKey, shiftDayKey } from '../lib/date';
import {
  activeDaysFromState,
  gradeForPercent,
  overallStats,
  percent,
  subjectStats,
  weekActivity,
} from '../lib/stats';
import {
  badge,
  btn,
  card,
  eyebrow,
  howTime,
  miniKicker,
  page,
  pageHeader,
  pageSub,
  pageTitle,
  sectionHead,
  sectionTitle,
  statCard,
  textLink,
} from '../lib/ui';
import { useApp } from '../store/AppStore';

const WEEK_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function Progress() {
  const { state } = useApp();
  const { openQuiz } = useShell();
  const profile = state.profile!;

  const stats = useMemo(() => overallStats(state), [state]);
  const mastery = useMemo(() => subjectStats(state), [state]);
  const activeDays = useMemo(() => activeDaysFromState(state), [state]);
  const week = useMemo(() => weekActivity(state, 7), [state]);

  const today = dayKey();
  const todayDate = parseDayKey(today);
  const mondayOffset = (todayDate.getDay() + 6) % 7;
  const calendarStart = shiftDayKey(today, -mondayOffset - 28);
  const calendarDays = Array.from({ length: 35 }, (_, index) => shiftDayKey(calendarStart, index));
  const activeInCalendar = calendarDays.filter((date) => activeDays.has(date)).length;

  const flashSessions = state.flashcards.sessions;
  const flashTrend = flashSessions.slice(-12);
  const flashTrendMax = Math.max(1, ...flashTrend.map((session) => session.score));
  const flashRecords = [...flashSessions].reverse().slice(0, 6);

  const examRecords = [...state.examAttempts].reverse();
  const quizRecords = [...state.quizAttempts].reverse().slice(0, 12);
  const checkRecords = [...state.topicAttempts].reverse().slice(0, 14);

  return (
    <div className={page}>
      <header className={pageHeader}>
        <div>
          <span className={eyebrow}>Your progress</span>
          <h1 className={pageTitle}>Look how far you&apos;ve come.</h1>
          <p className={pageSub}>Every streak, topic check, Daily Spark and exam is saved to your profile.</p>
        </div>
      </header>

      <section className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4" aria-label="Progress summary">
        <article className={statCard}>
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-orange-soft text-ink">
            <Flame size={25} fill="#ff8a4c" />
          </span>
          <div>
            <div className="font-display text-3xl font-bold leading-none text-ink">{stats.streak}</div>
            <div className="mt-1 text-sm font-extrabold text-ink">Day streak</div>
            <small className="text-xs font-bold text-ink-soft">Longest: {stats.longestStreak}</small>
          </div>
        </article>
        <article className={statCard}>
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-lime-soft text-ink">
            <Target size={25} />
          </span>
          <div>
            <div className="font-display text-3xl font-bold leading-none text-ink">{stats.answered}</div>
            <div className="mt-1 text-sm font-extrabold text-ink">Questions answered</div>
            <small className="text-xs font-bold text-ink-soft">
              {stats.topicChecks} topic {stats.topicChecks === 1 ? 'check' : 'checks'}
            </small>
          </div>
        </article>
        <article className={statCard}>
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-purple-soft text-ink">
            <CheckCircle2 size={25} />
          </span>
          <div>
            <div className="font-display text-3xl font-bold leading-none text-ink">{stats.accuracy}%</div>
            <div className="mt-1 text-sm font-extrabold text-ink">Overall accuracy</div>
            <small className="text-xs font-bold text-ink-soft">{stats.correct} correct answers</small>
          </div>
        </article>
        <article className={statCard}>
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-yellow-soft text-ink">
            <Trophy size={25} />
          </span>
          <div>
            <div className="font-display text-3xl font-bold leading-none text-ink">
              {stats.examsTaken > 0 && stats.bestExam > 0 ? stats.bestExam : '—'}
              {stats.bestExam > 0 ? <span className="text-base font-semibold text-ink-soft">/400</span> : null}
            </div>
            <div className="mt-1 text-sm font-extrabold text-ink">Best full exam</div>
            <small className="text-xs font-bold text-ink-soft">
              {stats.examsTaken} exam{stats.examsTaken === 1 ? '' : 's'} taken
            </small>
          </div>
        </article>
      </section>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <section className={`${card} p-5 sm:p-6`}>
          <div className={sectionHead}>
            <div>
              <span className={miniKicker}>
                <CalendarDays size={15} /> Consistency
              </span>
              <h2 className={sectionTitle}>Your last 5 weeks</h2>
            </div>
            <span className={howTime}>
              {activeInCalendar} active day{activeInCalendar === 1 ? '' : 's'}
            </span>
          </div>
          <p className="text-sm font-semibold leading-normal text-ink-soft">
            A day lights up when you log something you learned and finish that day&apos;s topic check.
          </p>

          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs font-extrabold text-ink-soft" aria-hidden="true">
            {WEEK_LABELS.map((label, index) => (
              <span key={index}>{label}</span>
            ))}
          </div>
          <div className="mt-1.5 grid grid-cols-7 gap-1.5" role="grid" aria-label="Activity calendar for the last five weeks">
            {calendarDays.map((date) => {
              const active = activeDays.has(date);
              const isToday = date === today;
              const isFuture = date > today;
              return (
                <div
                  key={date}
                  className={`flex aspect-square min-h-9 items-center justify-center rounded-xl border-2 text-xs font-extrabold ${
                    active
                      ? 'border-ink bg-success text-on-success'
                      : isFuture
                        ? 'border-line border-dashed bg-canvas text-ink-faint'
                        : isToday
                          ? 'border-primary bg-primary-soft text-ink'
                          : 'border-line bg-surface-soft text-ink-soft'
                  }`}
                  role="gridcell"
                  title={`${humanDayFull(date, today)}: ${active ? 'Day secured' : isFuture ? 'Upcoming' : 'Not secured'}`}
                >
                  {active ? <Check size={15} strokeWidth={3} /> : <span>{parseDayKey(date).getDate()}</span>}
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <i className="size-3 rounded border-2 border-ink bg-success" /> Day secured
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="size-3 rounded border-2 border-line bg-surface-soft" /> No log + check
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="size-3 rounded border-2 border-primary bg-primary-soft" /> Today
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5 border-t-2 border-line pt-3.5">
            <div>
              <span className="block text-xs font-bold text-ink-soft">Longest streak</span>
              <strong className="font-display text-base font-semibold text-ink">
                {stats.longestStreak} day{stats.longestStreak === 1 ? '' : 's'}
              </strong>
            </div>
            <div>
              <span className="block text-xs font-bold text-ink-soft">This week</span>
              <strong className="font-display text-base font-semibold text-ink">
                {week.filter((day) => day.active).length} / 7 days
              </strong>
            </div>
            <div>
              <span className="block text-xs font-bold text-ink-soft">Total active days</span>
              <strong className="font-display text-base font-semibold text-ink">{activeDays.size}</strong>
            </div>
          </div>
        </section>

        <section className={`${card} p-5 sm:p-6`}>
          <div className={sectionHead}>
            <div>
              <span className={miniKicker}>
                <BarChart3 size={15} /> Subject mastery
              </span>
              <h2 className={sectionTitle}>Where you shine</h2>
            </div>
          </div>
          <p className="text-sm font-semibold leading-normal text-ink-soft">
            Accuracy across topic checks, Daily Sparks and exams.
          </p>

          {stats.answered === 0 ? (
            <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line bg-surface-soft p-4 text-center">
              <img src="/mascots/zuri.webp" alt="" loading="lazy" className="size-20 rounded-2xl border-2 border-ink object-cover" />
              <p className="text-sm font-semibold text-ink-soft">
                No answers yet. Take a Daily Spark or a topic check and your bars will start to grow.
              </p>
            </div>
          ) : null}

          <div className="mt-4 flex flex-col gap-3.5">
            {profile.subjects.map((subjectId) => {
              const meta = SUBJECTS[subjectId];
              const item = mastery.find((entry) => entry.subject === subjectId);
              const answered = item?.answered ?? 0;
              return (
                <div className="flex items-center gap-3" key={subjectId}>
                  <Avatar id={meta.mascot} size={42} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-display text-base font-semibold text-ink">{meta.shortName}</strong>
                      <span className="text-sm font-extrabold text-ink">{answered > 0 ? `${item?.accuracy ?? 0}%` : '—'}</span>
                    </div>
                    <ProgressBar className="mt-1.5" value={answered > 0 ? item?.accuracy ?? 0 : 0} color={meta.deep} />
                    <small className="mt-1 block text-xs font-bold text-ink-soft">
                      {answered > 0
                        ? `${item?.correct ?? 0} correct out of ${answered} · ${subjectQuestionCount(subjectId)} in bank`
                        : `No answers yet · ${subjectQuestionCount(subjectId)} in bank`}
                    </small>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className={`${card} mt-5 p-5 sm:p-6`}>
        <div className={sectionHead}>
          <div>
            <span className={miniKicker}>
              <Layers size={15} /> Flashcards
            </span>
            <h2 className={sectionTitle}>Flash score and trend</h2>
          </div>
          <span className={howTime}>
            {flashSessions.length} {flashSessions.length === 1 ? 'session' : 'sessions'}
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {[
            { label: 'Best score', value: state.flashcards.highScore },
            { label: 'Cards answered', value: state.flashcards.answered },
            { label: 'Sessions played', value: flashSessions.length },
          ].map((item) => (
            <div className="rounded-2xl border-2 border-line bg-surface-soft p-3 text-center" key={item.label}>
              <span className="block text-xs font-extrabold uppercase tracking-wide text-ink-soft">{item.label}</span>
              <strong className="mt-0.5 block font-display text-2xl font-bold text-ink">{item.value}</strong>
            </div>
          ))}
        </div>

        {flashSessions.length === 0 ? (
          <EmptyState
            image="/mascots/zuri.webp"
            title="No flashcard sessions yet."
            text="Pick a subject and answer cards against the clock. Your best score and every round will show here."
            action={
              <Link to="/flashcards" className={btn('primary', 'sm')}>
                Play flashcards <ArrowRight size={16} />
              </Link>
            }
          />
        ) : (
          <>
            <div className="mt-4 rounded-2xl border-2 border-line bg-surface-soft p-4">
              <div className="flex h-36 items-end gap-1.5" role="img" aria-label="Flashcard scores over your recent sessions">
                {flashTrend.map((session) => (
                  <div
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                    key={session.id}
                    title={`${humanDayFull(session.date, today)} · ${session.label}: ${session.score} correct from ${session.answered} cards`}
                  >
                    <span
                      className="block w-full max-w-8 rounded-t-lg border-2 border-ink bg-primary"
                      style={{ height: `${Math.max(8, Math.round((session.score / flashTrendMax) * 100))}%` }}
                    />
                    <small className="text-xs font-extrabold text-ink-soft">{session.score}</small>
                  </div>
                ))}
              </div>
              <span className="mt-2 block text-xs font-bold text-ink-soft">Recent session scores</span>
            </div>

            <div className="mt-3.5 flex flex-col gap-2.5">
              {flashRecords.map((session) => (
                <div className="flex items-center gap-3 rounded-2xl border-2 border-line bg-surface-soft p-3" key={session.id}>
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-purple-soft text-ink">
                    <Layers size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-sm font-extrabold text-ink">{session.label}</strong>
                    <span className="block text-xs font-semibold text-ink-soft">
                      {humanDayFull(session.date, today)} · {formatClock(session.durationSeconds)} · {session.answered}{' '}
                      {session.answered === 1 ? 'card' : 'cards'}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full border-2 border-ink bg-lime px-2.5 py-1 text-xs font-extrabold text-on-accent">
                    {session.score} correct
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className={`${card} mt-5 p-5 sm:p-6`}>
        <div className={sectionHead}>
          <div>
            <span className={miniKicker}>Exam records</span>
            <h2 className={sectionTitle}>Exam history</h2>
          </div>
          <span className={howTime}>{examRecords.length} saved</span>
        </div>

        {examRecords.length === 0 ? (
          <EmptyState
            image="/mascots/newton.webp"
            title="No exam records yet."
            text="Sit a full 180-question paper or a one-subject exam. Your score, breakdown and answer review will be saved here."
            action={
              <Link to="/exam" className={btn('primary', 'sm')}>
                Open exam lobby <ArrowRight size={16} />
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {examRecords.map((attempt) => {
              const single = attempt.mode === 'single' || attempt.subjects.length === 1;
              const grade = gradeForPercent(percent(attempt.rawScore, attempt.total));
              return (
                <Link
                  to={`/exam/results/${attempt.id}`}
                  className="flex flex-col gap-3 rounded-2xl border-2 border-ink bg-surface-soft p-3.5 transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-hard sm:flex-row sm:flex-wrap sm:items-center"
                  key={attempt.id}
                >
                  <div className="flex min-w-0 items-center gap-3 sm:flex-1">
                    <div className="min-w-[64px] shrink-0 text-center font-display text-2xl font-bold leading-none text-ink sm:min-w-[76px]">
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
                      <p className="mt-1 text-sm font-semibold text-ink-soft">
                        {attempt.subjects.map((subject) => SUBJECTS[subject].shortName).join(' · ')}
                      </p>
                      <p className="text-xs font-bold text-ink-soft">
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

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className={`${card} p-5 sm:p-6`}>
          <div className={sectionHead}>
            <div>
              <span className={miniKicker}>
                <Zap size={15} /> Daily Sparks
              </span>
              <h2 className={sectionTitle}>Quiz history</h2>
            </div>
            <span className={howTime}>
              {state.quizAttempts.length} {state.quizAttempts.length === 1 ? 'attempt' : 'attempts'}
            </span>
          </div>

          {quizRecords.length === 0 ? (
            <EmptyState
              image="/mascots/koko.webp"
              title="No Daily Sparks yet."
              text="Ten quick questions across your four subjects. A fresh quiz pops up every day."
              action={
                <button type="button" className={btn('primary', 'sm')} onClick={openQuiz}>
                  Start a Daily Spark <Zap size={16} />
                </button>
              }
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {quizRecords.map((attempt) => (
                <div className="flex items-center gap-3 rounded-2xl border-2 border-line bg-surface-soft p-3" key={attempt.id}>
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-yellow text-on-accent">
                    <Zap size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-sm font-extrabold text-ink">
                      {humanDayFull(attempt.date, today)}
                    </strong>
                    <span className="block text-xs font-semibold text-ink-soft">
                      {new Date(attempt.createdAt).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })} ·{' '}
                      {percent(attempt.score, attempt.total)}% correct
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-xs font-extrabold text-ink">
                    {attempt.score}/{attempt.total}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className={`${card} p-5 sm:p-6`}>
          <div className={sectionHead}>
            <div>
              <span className={miniKicker}>
                <Target size={15} /> Topic checks
              </span>
              <h2 className={sectionTitle}>Check history</h2>
            </div>
            <span className={howTime}>
              {state.topicAttempts.length} {state.topicAttempts.length === 1 ? 'attempt' : 'attempts'}
            </span>
          </div>

          {checkRecords.length === 0 ? (
            <EmptyState
              image="/mascots/bibi.webp"
              title="No topic checks yet."
              text="Log one thing you learned, then answer five questions on that topic to lock it in."
              action={
                <Link to="/learn" className={btn('primary', 'sm')}>
                  Log something new <ArrowRight size={16} />
                </Link>
              }
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {checkRecords.map((attempt) => {
                const meta = SUBJECTS[attempt.subject];
                const grade = gradeForPercent(percent(attempt.score, attempt.total));
                return (
                  <div className="flex items-center gap-3 rounded-2xl border-2 border-line bg-surface-soft p-3" key={attempt.id}>
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-paper text-ink">
                      <Target size={19} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <strong className="block truncate text-sm font-extrabold text-ink">{attempt.topic}</strong>
                      <span className="block text-xs font-semibold text-ink-soft">
                        {meta.shortName} · {humanDayFull(attempt.date, today)} · {grade.label}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-xs font-extrabold text-ink">
                      {attempt.score}/{attempt.total}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
