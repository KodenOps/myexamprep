import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Flame,
  Library,
  PartyPopper,
  Target,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { useShell } from '../components/AppShell';
import { Avatar, ProgressBar } from '../components/ui';
import { SUBJECTS } from '../data/subjects';
import { subjectQuestionCount } from '../data/questions';
import { dayKey, greetingForNow, humanDay, parseDayKey } from '../lib/date';
import { overallStats, subjectStats, todayMission, weekActivity } from '../lib/stats';
import { useApp } from '../store/AppStore';

interface RecentItem {
  id: string;
  title: string;
  detail: string;
  date: string;
  createdAt: string;
  kind: 'log' | 'check' | 'exam' | 'quiz';
}

export function HomePage() {
  const { state, markQuizPrompted } = useApp();
  const { openQuiz, openProfile } = useShell();
  const profile = state.profile!;

  const stats = useMemo(() => overallStats(state), [state]);
  const mastery = useMemo(() => subjectStats(state), [state]);
  const mission = useMemo(() => todayMission(state), [state]);
  const week = useMemo(() => weekActivity(state, 7), [state]);

  const today = dayKey();
  const todayQuizAttempts = state.quizAttempts.filter((attempt) => attempt.date === today);
  const latestQuiz = todayQuizAttempts.length ? todayQuizAttempts[todayQuizAttempts.length - 1] : null;

  // Pop up the daily quiz once per day when it has not been completed yet.
  useEffect(() => {
    if (todayQuizAttempts.length > 0) return;
    if (state.quizPromptDate === today) return;
    const timer = window.setTimeout(() => {
      void markQuizPrompted(today).catch((error) => console.warn('Could not save quiz prompt state.', error));
      openQuiz();
    }, 950);
    return () => window.clearTimeout(timer);
  }, [today, todayQuizAttempts.length, state.quizPromptDate, markQuizPrompted, openQuiz]);

  const recentItems = useMemo<RecentItem[]>(() => {
    const logs: RecentItem[] = state.learningLogs.map((log) => ({
      id: `log-${log.id}`,
      title: `Logged ${SUBJECTS[log.subject].shortName}: ${log.topic}`,
      detail: log.learned,
      date: log.date,
      createdAt: log.createdAt,
      kind: 'log',
    }));
    const checks: RecentItem[] = state.topicAttempts.map((attempt) => ({
      id: `check-${attempt.id}`,
      title: `${SUBJECTS[attempt.subject].shortName} topic check · ${attempt.score}/${attempt.total}`,
      detail: attempt.topic,
      date: attempt.date,
      createdAt: attempt.createdAt,
      kind: 'check',
    }));
    const exams: RecentItem[] = state.examAttempts.map((attempt) => ({
      id: `exam-${attempt.id}`,
      title: `Mock exam · ${attempt.scaledScore}/400`,
      detail: attempt.subjects.map((subject) => SUBJECTS[subject].shortName).join(' · '),
      date: attempt.date,
      createdAt: attempt.createdAt,
      kind: 'exam',
    }));
    const quizzes: RecentItem[] = state.quizAttempts.map((attempt) => ({
      id: `quiz-${attempt.id}`,
      title: `Daily Spark · ${attempt.score}/${attempt.total}`,
      detail: '10-question memory jog',
      date: attempt.date,
      createdAt: attempt.createdAt,
      kind: 'quiz',
    }));
    return [...logs, ...checks, ...exams, ...quizzes]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 4);
  }, [state.learningLogs, state.topicAttempts, state.examAttempts, state.quizAttempts]);

  const missionDone = (mission.logDone ? 1 : 0) + (mission.checkDone ? 1 : 0);
  const pendingLog = mission.logsNeedingCheck.length
    ? mission.logsNeedingCheck[mission.logsNeedingCheck.length - 1]
    : null;

  const recentMeta: Record<RecentItem['kind'], { icon: typeof BookOpen; bg: string }> = {
    log: { icon: BookOpen, bg: 'var(--lime)' },
    check: { icon: Target, bg: '#ffd34e' },
    exam: { icon: Timer, bg: '#ffb38a' },
    quiz: { icon: Zap, bg: '#d4c4ff' },
  };

  return (
    <div className="page home-page">
      <header className="greeting-row">
        <div>
          <h1 className="greeting-title">
            {greetingForNow()}, <span className="greeting-name">{profile.username}</span>!
          </h1>
          <p className="greeting-sub">Ready for your next small win? It is right here.</p>
        </div>
        <div className="greeting-right">
          <span className="date-chip">
            <CalendarDays size={16} />
            {new Date().toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'long' })}
          </span>
          <button type="button" className="greeting-avatar" onClick={openProfile} aria-label="Edit profile">
            <Avatar id={profile.avatar} size={50} />
          </button>
        </div>
      </header>

      <div className="home-hero">
        <section className={`streak-card ${stats.streak > 0 ? 'is-lit' : ''}`} aria-label="Your daily streak">
          <span className="streak-orbit orbit-one" aria-hidden="true" />
          <span className="streak-orbit orbit-two" aria-hidden="true" />
          <div className="streak-top">
            <span className="streak-label">
              <Flame size={17} fill="currentColor" /> Your streak
            </span>
            <span className="streak-flame-badge">
              <Flame size={34} fill="#ff8a4c" strokeWidth={2.2} />
            </span>
          </div>
          <div className="streak-count-row">
            <span className="streak-number">{stats.streak}</span>
            <span className="streak-unit">
              {stats.streak === 1 ? 'day' : 'days'}
              <br />
              in a row
            </span>
          </div>
          <p className="streak-copy">
            {stats.streak === 0
              ? 'Log one thing you learn today and take its topic check. Your first spark starts now.'
              : mission.complete
                ? "Today's mission is done. Your streak is safe. See you tomorrow!"
                : mission.logDone
                  ? "One more step: take today's topic check to keep your streak alive."
                  : 'Keep it alive: log what you learn and take its topic check today.'}
          </p>
          <div className="week-dots" aria-label="Last seven days">
            {week.map((day) => (
              <div className="week-day" key={day.date}>
                <span
                  className={`week-dot ${day.active ? 'active' : ''} ${day.date === today ? 'today' : ''}`}
                  title={`${humanDay(day.date)}: ${day.active ? 'day secured' : 'not yet secured'}`}
                >
                  {day.active ? <Check size={17} strokeWidth={3} /> : parseDayKey(day.date).getDate()}
                </span>
                <span className="week-name">{parseDayKey(day.date).toLocaleDateString('en-NG', { weekday: 'narrow' })}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card mission-card" aria-label="Today's mission">
          <div className="mission-head">
            <div>
              <span className="mini-kicker">
                <Target size={15} /> Today&apos;s mission
              </span>
              <h2>Two tiny wins. One safe streak.</h2>
            </div>
            <span className={`progress-pill ${missionDone === 2 ? 'is-complete' : ''}`}>{missionDone}/2</span>
          </div>

          <div className="mission-list">
            <div className={`mission-item ${mission.logDone ? 'done' : ''}`}>
              <span className="mission-status">{mission.logDone ? <Check size={18} strokeWidth={3} /> : '1'}</span>
              <div className="mission-info">
                <h4>Log what you learned</h4>
                <p>
                  {mission.logDone
                    ? `Logged: ${mission.logsToday[mission.logsToday.length - 1].topic}`
                    : 'One idea, one sentence. Anything you understood today.'}
                </p>
              </div>
              {mission.logDone ? (
                <span className="mission-done-tag">Done</span>
              ) : (
                <Link to="/learn" className="btn btn-sm btn-lime">
                  Log now
                </Link>
              )}
            </div>

            <div className={`mission-item ${mission.checkDone ? 'done' : ''}`}>
              <span className="mission-status">{mission.checkDone ? <Check size={18} strokeWidth={3} /> : '2'}</span>
              <div className="mission-info">
                <h4>Take its topic check</h4>
                <p>
                  {mission.checkDone
                    ? "Checked! Today's mission is complete."
                    : pendingLog
                      ? '5 questions on what you just logged.'
                      : 'Log something first, then unlock the check.'}
                </p>
              </div>
              {mission.checkDone ? (
                <span className="mission-done-tag">Done</span>
              ) : pendingLog ? (
                <Link to={`/learn?check=${pendingLog.id}`} className="btn btn-sm btn-primary">
                  Start check
                </Link>
              ) : (
                <span className="mission-locked">Locked</span>
              )}
            </div>
          </div>

          {mission.complete ? (
            <div className="mission-complete">
              <PartyPopper size={18} /> Day secured! Your streak is safe.
            </div>
          ) : null}
        </section>
      </div>

      <section className="quick-grid" aria-label="Quick actions">
        <article className="quick-card spark">
          <span className="quick-icon"><Zap size={22} fill="#ffd34e" /></span>
          <div className="quick-art">
            <img src="/mascots/koko.webp" alt="" loading="lazy" />
          </div>
          <h3>Daily Spark</h3>
          <p>
            {latestQuiz
              ? `Today: ${latestQuiz.score}/${latestQuiz.total}. Want another go?`
              : '10 quick questions across your 4 subjects. A gentle memory jog.'}
          </p>
          <button type="button" className="btn btn-ink btn-sm" onClick={openQuiz}>
            {latestQuiz ? 'Play again' : 'Start daily spark'} <ArrowRight size={16} />
          </button>
        </article>

        <article className="quick-card exam">
          <span className="quick-icon"><Timer size={22} /></span>
          <div className="quick-art">
            <img src="/mascots/numi.webp" alt="" loading="lazy" />
          </div>
          <h3>Full mock exam</h3>
          <p>180 questions: 60 in English and 40 in each other subject. 2 hours on the clock.</p>
          <Link to="/exam" className="btn btn-ink btn-sm">
            {stats.examsTaken > 0 ? 'Sit another mock' : 'Start a mock'} <ArrowRight size={16} />
          </Link>
        </article>

        <article className="quick-card books">
          <span className="quick-icon"><Library size={22} /></span>
          <div className="quick-art">
            <img src="/mascots/zuri.webp" alt="" loading="lazy" />
          </div>
          <h3>Guidelines &amp; Syllabus</h3>
          <p>The 2027 JAMB topics for English, Biology, Chemistry and Physics. Free.</p>
          <Link to="/guidelines" className="btn btn-ink btn-sm">
            See the topics <ArrowRight size={16} />
          </Link>
        </article>
      </section>

      <section className="home-section">
        <div className="section-head">
          <div>
            <span className="mini-kicker"><BookOpen size={15} /> Your combo</span>
            <h2>Your subjects</h2>
          </div>
          <Link to="/progress" className="text-link">
            See my progress <ChevronRight size={16} />
          </Link>
        </div>

        <div className="subjects-grid">
          {profile.subjects.map((subjectId) => {
            const meta = SUBJECTS[subjectId];
            const item = mastery.find((entry) => entry.subject === subjectId);
            const answered = item?.answered ?? 0;
            return (
              <article className="subject-card" key={subjectId}>
                <div className="subject-card-top">
                  <span className="subject-thumb" style={{ background: meta.soft }}>
                    <img src={`/mascots/${meta.mascot}.webp`} alt={`${meta.mascotName} the ${meta.shortName} guide`} loading="lazy" />
                  </span>
                  <span className="subject-acc" style={{ color: meta.deep }}>
                    {answered > 0 ? `${item?.accuracy ?? 0}%` : 'New'}
                  </span>
                </div>
                <div>
                  <h3 className="subject-name">{meta.name}</h3>
                  <p className="subject-tag">{meta.tagline}</p>
                </div>
                <ProgressBar value={answered > 0 ? item?.accuracy ?? 0 : 0} color={meta.deep} />
                <div className="subject-foot">
                  <span>
                    {answered > 0 ? `${answered} answered` : 'Not started'} · {subjectQuestionCount(subjectId)} questions
                  </span>
                  <Link to={`/learn?subject=${subjectId}`} className="text-link">
                    Learn <ChevronRight size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {recentItems.length > 0 ? (
        <section className="card recent-card">
          <div className="section-head">
            <div>
              <span className="mini-kicker"><Trophy size={15} /> Keep it rolling</span>
              <h2>Recent wins</h2>
            </div>
            <Link to="/progress" className="text-link">
              All records <ChevronRight size={16} />
            </Link>
          </div>
          <div className="recent-list">
            {recentItems.map((item) => {
              const Icon = recentMeta[item.kind].icon;
              return (
                <div className="recent-row" key={item.id}>
                  <span className="recent-icon" style={{ background: recentMeta[item.kind].bg }}>
                    <Icon size={19} />
                  </span>
                  <div className="recent-text">
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </div>
                  <span className="recent-date">{humanDay(item.date)}</span>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="card how-card">
          <div className="section-head">
            <div>
              <span className="mini-kicker"><Target size={15} /> The daily loop</span>
              <h2>How MyExamPrep works</h2>
            </div>
            <span className="how-time">Takes about 10 minutes</span>
          </div>
          <div className="how-strip">
            <div className="how-step">
              <span className="how-num">1</span>
              <div>
                <h4>Log it</h4>
                <p>Write one thing you learned today. A single paragraph is enough.</p>
              </div>
            </div>
            <div className="how-step">
              <span className="how-num how-num-yellow">2</span>
              <div>
                <h4>Check it</h4>
                <p>Answer 5 quick questions on that topic. Read the explanations.</p>
              </div>
            </div>
            <div className="how-step">
              <span className="how-num how-num-orange">3</span>
              <div>
                <h4>Secure the day</h4>
                <p>Log + check = your streak grows. Come back tomorrow and do it again.</p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
