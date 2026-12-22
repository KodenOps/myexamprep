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
    <div className="page progress-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">Your progress</span>
          <h1>Look how far you&apos;ve come.</h1>
          <p>Every streak, topic check, Daily Spark and mock exam is saved here, on this device.</p>
        </div>
      </header>

      <section className="stats-grid" aria-label="Progress summary">
        <article className="card stat-card">
          <span className="stat-icon stat-orange"><Flame size={25} fill="#ff8a4c" /></span>
          <div>
            <div className="stat-value">{stats.streak}</div>
            <div className="stat-label">{stats.streak === 1 ? 'Day streak' : 'Day streak'}</div>
            <small className="stat-sub">Longest: {stats.longestStreak}</small>
          </div>
        </article>
        <article className="card stat-card">
          <span className="stat-icon stat-lime"><Target size={25} /></span>
          <div>
            <div className="stat-value">{stats.answered}</div>
            <div className="stat-label">Questions answered</div>
            <small className="stat-sub">
              {stats.topicChecks} topic {stats.topicChecks === 1 ? 'check' : 'checks'}
            </small>
          </div>
        </article>
        <article className="card stat-card">
          <span className="stat-icon stat-purple"><CheckCircle2 size={25} /></span>
          <div>
            <div className="stat-value">{stats.accuracy}%</div>
            <div className="stat-label">Overall accuracy</div>
            <small className="stat-sub">{stats.correct} correct answers</small>
          </div>
        </article>
        <article className="card stat-card">
          <span className="stat-icon stat-yellow"><Trophy size={25} /></span>
          <div>
            <div className="stat-value">
              {stats.examsTaken > 0 ? stats.bestExam : '—'}
              {stats.examsTaken > 0 ? <span>/400</span> : null}
            </div>
            <div className="stat-label">Best mock score</div>
            <small className="stat-sub">{stats.examsTaken} mock{stats.examsTaken === 1 ? '' : 's'} taken</small>
          </div>
        </article>
      </section>

      <div className="progress-grid">
        <section className="card calendar-card">
          <div className="section-head">
            <div>
              <span className="mini-kicker">
                <CalendarDays size={15} /> Consistency
              </span>
              <h2>Your last 5 weeks</h2>
            </div>
            <span className="how-time">
              {activeInCalendar} active day{activeInCalendar === 1 ? '' : 's'}
            </span>
          </div>
          <p className="calendar-copy">A day lights up when you log something you learned and finish that day&apos;s topic check.</p>

          <div className="calendar-head" aria-hidden="true">
            {WEEK_LABELS.map((label, index) => (
              <span key={index}>{label}</span>
            ))}
          </div>
          <div className="calendar-grid" role="grid" aria-label="Activity calendar for the last five weeks">
            {calendarDays.map((date) => {
              const active = activeDays.has(date);
              const isToday = date === today;
              const isFuture = date > today;
              return (
                <div
                  key={date}
                  className={`heat-cell ${active ? 'active' : ''} ${isToday ? 'today' : ''} ${isFuture ? 'future' : ''}`}
                  role="gridcell"
                  title={`${humanDayFull(date, today)}: ${active ? 'Day secured' : isFuture ? 'Upcoming' : 'Not secured'}`}
                >
                  {active ? <Check size={15} strokeWidth={3} /> : <span>{parseDayKey(date).getDate()}</span>}
                </div>
              );
            })}
          </div>

          <div className="heat-legend">
            <span><i className="legend-cell active" /> Day secured</span>
            <span><i className="legend-cell" /> No log + check</span>
            <span><i className="legend-cell today" /> Today</span>
          </div>

          <div className="calendar-foot">
            <div>
              <span>Longest streak</span>
              <strong>{stats.longestStreak} day{stats.longestStreak === 1 ? '' : 's'}</strong>
            </div>
            <div>
              <span>This week</span>
              <strong>{week.filter((day) => day.active).length} / 7 days</strong>
            </div>
            <div>
              <span>Total active days</span>
              <strong>{activeDays.size}</strong>
            </div>
          </div>
        </section>

        <section className="card mastery-card">
          <div className="section-head">
            <div>
              <span className="mini-kicker">
                <BarChart3 size={15} /> Subject mastery
              </span>
              <h2>Where you shine</h2>
            </div>
          </div>
          <p className="calendar-copy">Accuracy across topic checks, Daily Sparks and mock exams.</p>

          {stats.answered === 0 ? (
            <div className="side-empty">
              <img src="/mascots/zuri.webp" alt="" loading="lazy" />
              <p>No answers yet. Take a Daily Spark or a topic check and your bars will start to grow.</p>
            </div>
          ) : null}

          <div className="mastery-list">
            {profile.subjects.map((subjectId) => {
              const meta = SUBJECTS[subjectId];
              const item = mastery.find((entry) => entry.subject === subjectId);
              const answered = item?.answered ?? 0;
              return (
                <div className="mastery-row" key={subjectId}>
                  <Avatar id={meta.mascot} size={42} />
                  <div className="mastery-info">
                    <div className="mastery-top">
                      <strong>{meta.shortName}</strong>
                      <span>{answered > 0 ? `${item?.accuracy ?? 0}%` : '—'}</span>
                    </div>
                    <ProgressBar value={answered > 0 ? item?.accuracy ?? 0 : 0} color={meta.deep} />
                    <small>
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

      <section className="card records-section flashcards-progress-card">
        <div className="section-head">
          <div>
            <span className="mini-kicker">
              <Layers size={15} /> Flashcards
            </span>
            <h2>Flash score and trend</h2>
          </div>
          <span className="how-time">
            {flashSessions.length} {flashSessions.length === 1 ? 'session' : 'sessions'}
          </span>
        </div>

        <div className="flash-summary">
          <div>
            <span>Best score</span>
            <strong>{state.flashcards.highScore}</strong>
          </div>
          <div>
            <span>Cards answered</span>
            <strong>{state.flashcards.answered}</strong>
          </div>
          <div>
            <span>Sessions played</span>
            <strong>{flashSessions.length}</strong>
          </div>
        </div>

        {flashSessions.length === 0 ? (
          <EmptyState
            image="/mascots/zuri.webp"
            title="No flashcard sessions yet."
            text="Pick a subject and answer cards against the clock. Your best score and every round will show here."
            action={
              <Link to="/flashcards" className="btn btn-primary btn-sm">
                Play flashcards <ArrowRight size={16} />
              </Link>
            }
          />
        ) : (
          <>
            <div className="flash-trend-wrap">
              <div className="flash-trend" role="img" aria-label="Flashcard scores over your recent sessions">
                {flashTrend.map((session) => (
                  <div
                    className="flash-trend-col"
                    key={session.id}
                    title={`${humanDayFull(session.date, today)} · ${session.label}: ${session.score} correct from ${session.answered} cards`}
                  >
                    <span
                      className="flash-trend-bar"
                      style={{ height: `${Math.max(8, Math.round((session.score / flashTrendMax) * 100))}%` }}
                    />
                    <small>{session.score}</small>
                  </div>
                ))}
              </div>
              <span className="flash-trend-label">Recent session scores</span>
            </div>

            <div className="record-list flash-record-list">
              {flashRecords.map((session) => (
                <div className="record-row" key={session.id}>
                  <span className="record-icon" style={{ background: 'var(--purple-soft)' }}>
                    <Layers size={19} />
                  </span>
                  <div className="record-main">
                    <strong>{session.label}</strong>
                    <span>
                      {humanDayFull(session.date, today)} · {formatClock(session.durationSeconds)} · {session.answered}{' '}
                      {session.answered === 1 ? 'card' : 'cards'}
                    </span>
                  </div>
                  <span className="score-pill">{session.score} correct</span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="card records-section">
        <div className="section-head">
          <div>
            <span className="mini-kicker">Exam records</span>
            <h2>Mock exam history</h2>
          </div>
          <span className="how-time">{examRecords.length} saved</span>
        </div>

        {examRecords.length === 0 ? (
          <EmptyState
            image="/mascots/newton.webp"
            title="No mock exam records yet."
            text="Sit a full 240-question paper and your score, subject breakdown and answer review will be saved here."
            action={
              <Link to="/exam" className="btn btn-primary btn-sm">
                Start a mock exam <ArrowRight size={16} />
              </Link>
            }
          />
        ) : (
          <div className="exam-record-list">
            {examRecords.map((attempt) => {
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
                    <p>
                      {attempt.subjects.map((subject) => SUBJECTS[subject].shortName).join(' · ')}
                    </p>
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

      <div className="records-grid">
        <section className="card record-panel">
          <div className="section-head">
            <div>
              <span className="mini-kicker">
                <Zap size={15} /> Daily Sparks
              </span>
              <h2>Quiz history</h2>
            </div>
            <span className="how-time">
              {state.quizAttempts.length} {state.quizAttempts.length === 1 ? 'attempt' : 'attempts'}
            </span>
          </div>

          {quizRecords.length === 0 ? (
            <EmptyState
              image="/mascots/koko.webp"
              title="No Daily Sparks yet."
              text="Ten quick questions across your four subjects. A fresh quiz pops up every day."
              action={
                <button type="button" className="btn btn-primary btn-sm" onClick={openQuiz}>
                  Start a Daily Spark <Zap size={16} />
                </button>
              }
            />
          ) : (
            <div className="record-list">
              {quizRecords.map((attempt) => (
                <div className="record-row" key={attempt.id}>
                  <span className="record-icon" style={{ background: '#ffe58a' }}>
                    <Zap size={19} />
                  </span>
                  <div className="record-main">
                    <strong>{humanDayFull(attempt.date, today)}</strong>
                    <span>
                      {new Date(attempt.createdAt).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })} ·{' '}
                      {percent(attempt.score, attempt.total)}% correct
                    </span>
                  </div>
                  <span className="score-pill">
                    {attempt.score}/{attempt.total}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card record-panel">
          <div className="section-head">
            <div>
              <span className="mini-kicker">
                <Target size={15} /> Topic checks
              </span>
              <h2>Check history</h2>
            </div>
            <span className="how-time">
              {state.topicAttempts.length} {state.topicAttempts.length === 1 ? 'attempt' : 'attempts'}
            </span>
          </div>

          {checkRecords.length === 0 ? (
            <EmptyState
              image="/mascots/bibi.webp"
              title="No topic checks yet."
              text="Log one thing you learned, then answer five questions on that topic to lock it in."
              action={
                <Link to="/learn" className="btn btn-primary btn-sm">
                  Log something new <ArrowRight size={16} />
                </Link>
              }
            />
          ) : (
            <div className="record-list">
              {checkRecords.map((attempt) => {
                const meta = SUBJECTS[attempt.subject];
                const grade = gradeForPercent(percent(attempt.score, attempt.total));
                return (
                  <div className="record-row" key={attempt.id}>
                    <span className="record-icon" style={{ background: meta.soft }}>
                      <Target size={19} color={meta.deep} />
                    </span>
                    <div className="record-main">
                      <strong>{attempt.topic}</strong>
                      <span>
                        {meta.shortName} · {humanDayFull(attempt.date, today)} · {grade.label}
                      </span>
                    </div>
                    <span className="score-pill">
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
