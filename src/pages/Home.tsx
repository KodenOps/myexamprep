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
import { btn, card, miniKicker, page, sectionHead, sectionTitle, textLink } from '../lib/ui';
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
    const exams: RecentItem[] = state.examAttempts.map((attempt) => {
      const single = attempt.mode === 'single' || attempt.subjects.length === 1;
      const label = single ? `${SUBJECTS[attempt.subjects[0]].shortName} exam` : 'Full exam';
      return {
        id: `exam-${attempt.id}`,
        title: `${label} · ${attempt.scaledScore}/${single ? 100 : 400}`,
        detail: attempt.subjects.map((subject) => SUBJECTS[subject].shortName).join(' · '),
        date: attempt.date,
        createdAt: attempt.createdAt,
        kind: 'exam',
      };
    });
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

  const recentMeta: Record<RecentItem['kind'], { icon: typeof BookOpen; box: string }> = {
    log: { icon: BookOpen, box: 'border-ink bg-lime text-on-accent' },
    check: { icon: Target, box: 'border-ink bg-yellow text-on-accent' },
    exam: { icon: Timer, box: 'border-ink bg-purple-soft text-ink' },
    quiz: { icon: Zap, box: 'border-ink bg-orange-soft text-ink' },
  };

  return (
    <div className={page}>
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.8rem)] font-bold leading-[1.05] tracking-[-0.03em] text-ink">
            {greetingForNow()}, <span className="text-link">{profile.username}</span>!
          </h1>
          <p className="mt-1.5 text-base font-medium text-ink-soft">Ready for your next small win? It is right here.</p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-sm font-extrabold text-ink shadow-hard-sm">
            <CalendarDays size={16} />
            {new Date().toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'long' })}
          </span>
          <button type="button" className="rounded-full" onClick={openProfile} aria-label="Edit profile">
            <Avatar id={profile.avatar} size={50} />
          </button>
        </div>
      </header>

      <div className="grid items-stretch gap-4 lg:grid-cols-[1.05fr_1fr]">
        <section
          className="relative overflow-hidden rounded-[26px] border-2 border-ink bg-primary p-5 text-on-primary shadow-hard-lg sm:p-6"
          aria-label="Your daily streak"
        >
          <span className="pointer-events-none absolute -top-12 -right-12 size-44 rounded-full border-[14px] border-on-primary/20" aria-hidden="true" />
          <span className="pointer-events-none absolute -bottom-16 -left-10 size-40 rounded-full border-[14px] border-on-primary/15" aria-hidden="true" />
          <div className="relative flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-on-primary">
              <Flame size={17} fill="currentColor" /> Your streak
            </span>
            <span className="inline-flex size-12 items-center justify-center rounded-2xl border-2 border-ink bg-paper shadow-hard-sm">
              <Flame size={30} fill="#ff8a4c" strokeWidth={2.2} />
            </span>
          </div>
          <div className="relative mt-2 flex items-end gap-2.5">
            <span className="font-display text-[3.4rem] font-bold leading-none text-on-primary">{stats.streak}</span>
            <span className="pb-1.5 text-base font-extrabold leading-tight text-on-primary">
              {stats.streak === 1 ? 'day' : 'days'}
              <br />
              in a row
            </span>
          </div>
          <p className="relative mt-2.5 max-w-[440px] text-[0.95rem] font-semibold leading-normal text-on-primary">
            {stats.streak === 0
              ? 'Log one thing you learn today and take its topic check. Your first spark starts now.'
              : mission.complete
                ? "Today's mission is done. Your streak is safe. See you tomorrow!"
                : mission.logDone
                  ? "One more step: take today's topic check to keep your streak alive."
                  : 'Keep it alive: log what you learn and take its topic check today.'}
          </p>
          <div className="relative mt-4 grid grid-cols-7 gap-1 sm:gap-1.5" aria-label="Last seven days">
            {week.map((day) => {
              const active = day.active;
              const isToday = day.date === today;
              return (
                <div className="flex min-w-0 flex-col items-center gap-1" key={day.date}>
                  <span
                    className={`inline-flex size-7 items-center justify-center rounded-full border-2 text-xs font-extrabold sm:size-9 sm:text-sm ${
                      active
                        ? 'border-ink bg-lime text-on-accent'
                        : isToday
                          ? 'border-on-primary bg-paper text-ink'
                          : 'border-on-primary/60 bg-primary-hover text-on-primary'
                    }`}
                    title={`${humanDay(day.date)}: ${active ? 'day secured' : 'not yet secured'}`}
                  >
                    {active ? <Check size={17} strokeWidth={3} /> : parseDayKey(day.date).getDate()}
                  </span>
                  <span className="text-xs font-extrabold text-on-primary">
                    {parseDayKey(day.date).toLocaleDateString('en-NG', { weekday: 'narrow' })}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className={`${card} p-5 sm:p-6`} aria-label="Today's mission">
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div>
              <span className={miniKicker}>
                <Target size={15} /> Today&apos;s mission
              </span>
              <h2 className="mt-1 font-display text-[1.55rem] font-semibold leading-tight text-ink">
                Two tiny wins. One safe streak.
              </h2>
            </div>
            <span
              className={`inline-flex min-w-[54px] items-center justify-center rounded-full border-2 border-ink px-3 py-1.5 font-display text-[0.95rem] font-semibold ${
                missionDone === 2 ? 'bg-lime text-on-accent' : 'bg-yellow text-on-accent'
              }`}
            >
              {missionDone}/2
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-line bg-surface-soft p-3">
              <span
                className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-base font-bold ${
                  mission.logDone ? 'bg-success text-on-success' : 'bg-paper text-ink'
                }`}
              >
                {mission.logDone ? <Check size={18} strokeWidth={3} /> : '1'}
              </span>
              <div className="min-w-0 flex-1">
                <h4 className="font-display text-base font-semibold text-ink">Log what you learned</h4>
                <p className="mt-0.5 text-[0.85rem] font-semibold leading-snug text-ink-soft">
                  {mission.logDone
                    ? `Logged: ${mission.logsToday[mission.logsToday.length - 1].topic}`
                    : 'One idea, one sentence. Anything you understood today.'}
                </p>
              </div>
              {mission.logDone ? (
                <span className="inline-flex items-center rounded-full border-2 border-success bg-success-soft px-2.5 py-1 text-xs font-extrabold text-success">
                  Done
                </span>
              ) : (
                <Link to="/learn" className={btn('lime', 'sm')}>
                  Log now
                </Link>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-line bg-surface-soft p-3">
              <span
                className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-base font-bold ${
                  mission.checkDone ? 'bg-success text-on-success' : 'bg-paper text-ink'
                }`}
              >
                {mission.checkDone ? <Check size={18} strokeWidth={3} /> : '2'}
              </span>
              <div className="min-w-0 flex-1">
                <h4 className="font-display text-base font-semibold text-ink">Take its topic check</h4>
                <p className="mt-0.5 text-[0.85rem] font-semibold leading-snug text-ink-soft">
                  {mission.checkDone
                    ? "Checked! Today's mission is complete."
                    : pendingLog
                      ? '5 questions on what you just logged.'
                      : 'Log something first, then unlock the check.'}
                </p>
              </div>
              {mission.checkDone ? (
                <span className="inline-flex items-center rounded-full border-2 border-success bg-success-soft px-2.5 py-1 text-xs font-extrabold text-success">
                  Done
                </span>
              ) : pendingLog ? (
                <Link to={`/learn?check=${pendingLog.id}`} className={btn('primary', 'sm')}>
                  Start check
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-full border-2 border-line bg-surface-muted px-2.5 py-1 text-xs font-extrabold text-ink-soft">
                  Locked
                </span>
              )}
            </div>
          </div>

          {mission.complete ? (
            <div className="mt-3 flex items-center gap-2 rounded-2xl border-2 border-success bg-success-soft p-3 text-sm font-extrabold text-success">
              <PartyPopper size={18} /> Day secured! Your streak is safe.
            </div>
          ) : null}
        </section>
      </div>

      <section className="mt-5 grid gap-4 md:grid-cols-3" aria-label="Quick actions">
        <article className="relative overflow-hidden rounded-[26px] border-2 border-ink bg-yellow-soft p-5 shadow-hard">
          <span className="inline-flex size-10 items-center justify-center rounded-xl border-2 border-ink bg-paper text-warning">
            <Zap size={22} fill="#c98a00" />
          </span>
          <img src="/mascots/koko.webp" alt="" loading="lazy" className="pointer-events-none absolute right-3 bottom-12 size-20 rounded-2xl border-2 border-ink bg-paper object-cover max-sm:hidden" />
          <h3 className="mt-3 font-display text-xl font-semibold text-ink">Daily Spark</h3>
          <p className="mt-1.5 max-w-[75%] text-[0.9rem] font-semibold leading-normal text-ink-soft max-sm:max-w-none">
            {latestQuiz
              ? `Today: ${latestQuiz.score}/${latestQuiz.total}. Want another go?`
              : '10 quick questions across your 4 subjects. A gentle memory jog.'}
          </p>
          <button type="button" className={`${btn('ink', 'sm')} mt-3.5`} onClick={openQuiz}>
            {latestQuiz ? 'Play again' : 'Start daily spark'} <ArrowRight size={16} />
          </button>
        </article>

        <article className="relative overflow-hidden rounded-[26px] border-2 border-ink bg-purple-soft p-5 shadow-hard">
          <span className="inline-flex size-10 items-center justify-center rounded-xl border-2 border-ink bg-paper text-ink">
            <Timer size={22} />
          </span>
          <img src="/mascots/numi.webp" alt="" loading="lazy" className="pointer-events-none absolute right-3 bottom-12 size-20 rounded-2xl border-2 border-ink bg-paper object-cover max-sm:hidden" />
          <h3 className="mt-3 font-display text-xl font-semibold text-ink">Exam lobby</h3>
          <p className="mt-1.5 max-w-[75%] text-[0.9rem] font-semibold leading-normal text-ink-soft max-sm:max-w-none">
            Sit the full 180-question mock, or focus on one subject and get a score out of 100%.
          </p>
          <Link to="/exam" className={`${btn('ink', 'sm')} mt-3.5`}>
            {stats.examsTaken > 0 ? 'Go to exam lobby' : 'Start an exam'} <ArrowRight size={16} />
          </Link>
        </article>

        <article className="relative overflow-hidden rounded-[26px] border-2 border-ink bg-lime-soft p-5 shadow-hard">
          <span className="inline-flex size-10 items-center justify-center rounded-xl border-2 border-ink bg-paper text-ink">
            <Library size={22} />
          </span>
          <img src="/mascots/zuri.webp" alt="" loading="lazy" className="pointer-events-none absolute right-3 bottom-12 size-20 rounded-2xl border-2 border-ink bg-paper object-cover max-sm:hidden" />
          <h3 className="mt-3 font-display text-xl font-semibold text-ink">Guidelines &amp; Syllabus</h3>
          <p className="mt-1.5 max-w-[75%] text-[0.9rem] font-semibold leading-normal text-ink-soft max-sm:max-w-none">
            The 2027 JAMB topics for {profile.subjects.map((id) => SUBJECTS[id].shortName).join(', ')}. Free.
          </p>
          <Link to="/guidelines" className={`${btn('ink', 'sm')} mt-3.5`}>
            See the topics <ArrowRight size={16} />
          </Link>
        </article>
      </section>

      <section className="mt-6">
        <div className={sectionHead}>
          <div>
            <span className={miniKicker}>
              <BookOpen size={15} /> Your combo
            </span>
            <h2 className={sectionTitle}>Your subjects</h2>
          </div>
          <Link to="/progress" className={textLink}>
            See my progress <ChevronRight size={16} />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {profile.subjects.map((subjectId) => {
            const meta = SUBJECTS[subjectId];
            const item = mastery.find((entry) => entry.subject === subjectId);
            const answered = item?.answered ?? 0;
            return (
              <article className={`${card} p-4`} key={subjectId}>
                <div className="flex items-center justify-between gap-2">
                  <span className="size-14 overflow-hidden rounded-2xl border-2 border-ink bg-paper-deep">
                    <img
                      src={`/mascots/${meta.mascot}.webp`}
                      alt={`${meta.mascotName} the ${meta.shortName} guide`}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  </span>
                  <span className="rounded-full border-2 border-line bg-surface-muted px-2.5 py-1 font-display text-sm font-bold text-ink">
                    {answered > 0 ? `${item?.accuracy ?? 0}%` : 'New'}
                  </span>
                </div>
                <div className="mt-3">
                  <h3 className="font-display text-lg font-semibold leading-tight text-ink">{meta.name}</h3>
                  <p className="mt-0.5 text-[0.82rem] font-semibold leading-snug text-ink-soft">{meta.tagline}</p>
                </div>
                <ProgressBar className="mt-3" value={answered > 0 ? item?.accuracy ?? 0 : 0} color={meta.deep} />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[0.76rem] font-bold text-ink-soft">
                    {answered > 0 ? `${answered} answered` : 'Not started'} · {subjectQuestionCount(subjectId)} questions
                  </span>
                  <Link to={`/learn?subject=${subjectId}`} className={textLink}>
                    Learn <ChevronRight size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {recentItems.length > 0 ? (
        <section className={`${card} mt-5 p-5 sm:p-6`}>
          <div className={sectionHead}>
            <div>
              <span className={miniKicker}>
                <Trophy size={15} /> Keep it rolling
              </span>
              <h2 className={sectionTitle}>Recent wins</h2>
            </div>
            <Link to="/progress" className={textLink}>
              All records <ChevronRight size={16} />
            </Link>
          </div>
          <div className="flex flex-col gap-2.5">
            {recentItems.map((item) => {
              const meta = recentMeta[item.kind];
              const Icon = meta.icon;
              return (
                <div
                  className="flex items-center gap-3 rounded-2xl border-2 border-line bg-surface-soft p-3"
                  key={item.id}
                >
                  <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl border-2 ${meta.box}`}>
                    <Icon size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-sm font-extrabold text-ink">{item.title}</strong>
                    <span className="block truncate text-xs font-semibold text-ink-soft">{item.detail}</span>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-ink-soft">{humanDay(item.date)}</span>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section className={`${card} mt-5 p-5 sm:p-6`}>
          <div className={sectionHead}>
            <div>
              <span className={miniKicker}>
                <Target size={15} /> The daily loop
              </span>
              <h2 className={sectionTitle}>How MyExamPrep works</h2>
            </div>
            <span className="inline-flex items-center rounded-full border-2 border-line bg-surface-muted px-3 py-1 text-xs font-extrabold text-ink-soft">
              Takes about 10 minutes
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {[
              { n: '1', box: 'bg-lime', title: 'Log it', text: 'Write one thing you learned today. A single paragraph is enough.' },
              { n: '2', box: 'bg-yellow', title: 'Check it', text: 'Answer 5 quick questions on that topic. Read the explanations.' },
              { n: '3', box: 'bg-orange', title: 'Secure the day', text: 'Log + check = your streak grows. Come back tomorrow and do it again.' },
            ].map((step) => (
              <div className="flex gap-3 rounded-2xl border-2 border-line bg-surface-soft p-3.5" key={step.n}>
                <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-base font-bold text-on-accent ${step.box}`}>
                  {step.n}
                </span>
                <div>
                  <h4 className="font-display text-base font-semibold text-ink">{step.title}</h4>
                  <p className="mt-0.5 text-[0.85rem] font-semibold leading-snug text-ink-soft">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
