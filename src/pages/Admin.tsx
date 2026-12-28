import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Layers,
  Lock,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Swords,
  Target,
  Timer,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { Avatar, SubjectChip } from '../components/ui';
import { AVATAR_MAP, SUBJECT_LIST, SUBJECTS } from '../data/subjects';
import {
  canClaimFirstAdmin,
  claimFirstAdmin,
  fetchAdminOverview,
  normalizeMode,
  setUserRole,
  updateDuelSettings,
  type AdminActivity,
  type AdminExamAttempt,
  type AdminLearningLog,
  type AdminOverview,
  type AdminProfile,
  type AdminQuizAttempt,
  type AdminTopicAttempt,
} from '../lib/admin';
import { formatClock } from '../lib/date';
import {
  badge,
  btn,
  card,
  eyebrow,
  formError,
  howTime,
  input,
  miniKicker,
  page,
  pageHeader,
  pageSub,
  pageTitle,
  sectionHead,
  sectionTitle,
  statCard,
  topicChip,
} from '../lib/ui';
import { useApp } from '../store/AppStore';
import type { DuelSettings } from '../lib/duel';
import type { AnswerRecord, SubjectId, UserRole } from '../types';

type AdminTab = 'overview' | 'activity' | 'learners' | 'learning' | 'exams' | 'practice' | 'duels';

const EVENT_LABELS: Record<string, string> = {
  account_created: 'Account created',
  login: 'Login',
  logout: 'Logout',
  page_view: 'Page visit',
  profile_updated: 'Profile updated',
  theme_changed: 'Theme changed',
  install_prompt_dismissed: 'Install prompt',
  learning_log: 'Learning log',
  topic_attempt: 'Topic check',
  exam_attempt: 'Exam submitted',
  daily_quiz: 'Daily Spark',
  flashcard_session: 'Flashcards',
  video_opened: 'Video opened',
  video_watched: 'Video watched',
  video_unwatched: 'Video unwatched',
  playlist_opened: 'Playlist opened',
  syllabus_opened: 'Syllabus opened',
  syllabus_downloaded: 'Syllabus download',
  admin_action: 'Admin action',
  admin_claimed: 'Admin set up',
  role_changed: 'Role changed',
  duel_room_created: 'Duel room opened',
  duel_invite_sent: 'Duel invite sent',
  duel_invite_accepted: 'Duel invite accepted',
  duel_invite_declined: 'Duel invite declined',
  duel_started: 'Duel started',
  duel_finished: 'Duel finished',
  duel_settings_updated: 'Duel rules changed',
};

const EVENT_TONES: Record<string, string> = {
  account_created: 'bg-lime-soft',
  login: 'bg-success-soft',
  logout: 'bg-surface-muted',
  page_view: 'bg-surface-soft',
  learning_log: 'bg-lime-soft',
  topic_attempt: 'bg-yellow-soft',
  exam_attempt: 'bg-purple-soft',
  daily_quiz: 'bg-orange-soft',
  flashcard_session: 'bg-pink-soft',
  video_opened: 'bg-yellow-soft',
  video_watched: 'bg-yellow-soft',
  video_unwatched: 'bg-yellow-soft',
  playlist_opened: 'bg-yellow-soft',
  syllabus_opened: 'bg-primary-soft',
  syllabus_downloaded: 'bg-primary-soft',
  admin_action: 'bg-yellow-soft',
  role_changed: 'bg-yellow-soft',
  admin_claimed: 'bg-yellow-soft',
  duel_room_created: 'bg-purple-soft',
  duel_invite_sent: 'bg-orange-soft',
  duel_invite_accepted: 'bg-lime-soft',
  duel_invite_declined: 'bg-surface-muted',
  duel_started: 'bg-pink-soft',
  duel_finished: 'bg-yellow-soft',
  duel_settings_updated: 'bg-yellow-soft',
};

function fmtWhen(value?: string | null): string {
  if (!value) return 'Never';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function eventLabel(type: string): string {
  return EVENT_LABELS[type] ?? type.replace(/_/g, ' ');
}

function subjectName(id: SubjectId): string {
  return SUBJECTS[id]?.shortName ?? id;
}

function matches(value: string, query: string): boolean {
  return !query || value.toLowerCase().includes(query);
}

function AnswerList({ answers }: { answers: AnswerRecord[] }) {
  if (!answers.length) return <p className="text-sm font-semibold text-ink-soft">No answers recorded.</p>;
  return (
    <div className="mt-2 max-h-[320px] overflow-auto rounded-2xl border-2 border-line">
      <table className="w-full min-w-[520px] border-collapse text-left text-xs">
        <thead className="bg-surface-muted text-ink-soft">
          <tr>
            <th className="px-3 py-2 font-extrabold">#</th>
            <th className="px-3 py-2 font-extrabold">Question ID</th>
            <th className="px-3 py-2 font-extrabold">Selected</th>
            <th className="px-3 py-2 font-extrabold">Result</th>
          </tr>
        </thead>
        <tbody>
          {answers.map((answer, index) => (
            <tr className="border-t border-line bg-paper" key={`${answer.questionId}-${index}`}>
              <td className="px-3 py-2 font-bold text-ink-soft">{index + 1}</td>
              <td className="px-3 py-2 font-mono text-[0.68rem] text-ink">{answer.questionId}</td>
              <td className="px-3 py-2 font-semibold text-ink">
                {answer.selected === null ? 'Skipped' : `Option ${answer.selected + 1}`}
              </td>
              <td className="px-3 py-2">
                <span
                  className={`${badge} ${
                    answer.correct ? 'border-success bg-success-soft text-success' : 'border-danger bg-danger-soft text-danger'
                  }`}
                >
                  {answer.correct ? 'Correct' : 'Wrong'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyAdmin({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed border-line bg-surface-soft p-7 text-center">
      <strong className="font-display text-lg font-semibold text-ink">{title}</strong>
      <span className="max-w-[440px] text-sm font-semibold text-ink-soft">{text}</span>
    </div>
  );
}

function AnswerToggle({
  id,
  expandedId,
  onToggle,
  count,
}: {
  id: string;
  expandedId: string | null;
  onToggle: (id: string | null) => void;
  count: number;
}) {
  const open = expandedId === id;
  return (
    <button type="button" className={btn('paper', 'sm')} onClick={() => onToggle(open ? null : id)} aria-expanded={open}>
      <CheckCircle2 size={15} /> {open ? 'Hide' : 'Show'} {count} answers
    </button>
  );
}

function EventRow({ event, username }: { event: AdminActivity; username: string }) {
  const tone = EVENT_TONES[event.type] ?? 'bg-surface-soft';
  const hasDetail = event.detail && Object.keys(event.detail).length > 0;
  return (
    <div className="rounded-2xl border-2 border-line bg-surface-soft p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`${badge} ${tone}`}>{eventLabel(event.type)}</span>
            <span className="font-display text-sm font-semibold text-ink">{username}</span>
            <span className="text-xs font-bold text-ink-soft">@{event.usernameKey}</span>
          </div>
          <p className="mt-1.5 break-words text-sm font-semibold leading-snug text-ink">{event.summary}</p>
        </div>
        <span className="shrink-0 text-xs font-bold text-ink-soft">{fmtWhen(event.createdAt)}</span>
      </div>
      {hasDetail ? (
        <details className="mt-2">
          <summary className="cursor-pointer text-xs font-extrabold text-link">View details</summary>
          <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded-xl border-2 border-line bg-paper p-2.5 text-[0.7rem] font-semibold text-ink-soft">
            {JSON.stringify(event.detail, null, 2)}
          </pre>
        </details>
      ) : null}
    </div>
  );
}

function DuelSettingsForm({ initial }: { initial: DuelSettings }) {
  const { reload, trackEvent } = useApp();
  const [subjects, setSubjects] = useState<SubjectId[]>(initial.enabledSubjects);
  const [questionCount, setQuestionCount] = useState(String(initial.questionCount));
  const [seconds, setSeconds] = useState(String(initial.secondsPerQuestion));
  const [basePoints, setBasePoints] = useState(String(initial.basePoints));
  const [speedBonus, setSpeedBonus] = useState(String(initial.speedBonus));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    setSubjects(initial.enabledSubjects);
    setQuestionCount(String(initial.questionCount));
    setSeconds(String(initial.secondsPerQuestion));
    setBasePoints(String(initial.basePoints));
    setSpeedBonus(String(initial.speedBonus));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial.questionCount, initial.secondsPerQuestion, initial.basePoints, initial.speedBonus, initial.enabledSubjects.join(',')]);

  const toggleSubject = (id: SubjectId) => {
    setSaved('');
    setSubjects((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const save = async () => {
    setSaving(true);
    setError('');
    setSaved('');
    try {
      const next = await updateDuelSettings({
        enabledSubjects: subjects,
        questionCount: Math.round(Number(questionCount)),
        secondsPerQuestion: Math.round(Number(seconds)),
        basePoints: Math.round(Number(basePoints)),
        speedBonus: Math.round(Number(speedBonus)),
      });
      setSaved('Duel rules saved. New rooms will use these rules.');
      void trackEvent('admin_action', 'Updated duel rules', { ...next });
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the duel rules.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={`${card} p-5 sm:p-6`}>
      <div className={sectionHead}>
        <div>
          <span className={miniKicker}>
            <Swords size={14} /> Duel rules
          </span>
          <h2 className={sectionTitle}>Subjects and game rules</h2>
        </div>
      </div>
      <p className="text-sm font-semibold leading-normal text-ink-soft">
        Every new duel room copies these rules. Pick the subjects hosts can choose, the number of questions, the time per
        question, the points for a correct answer and the maximum speed bonus.
      </p>

      <div className="mt-4">
        <span className={miniKicker}>Duel subjects ({subjects.length} selected)</span>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SUBJECT_LIST.map((item) => {
            const active = subjects.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                className={`rounded-full border-2 px-3 py-1.5 font-display text-xs font-semibold transition-colors ${
                  active
                    ? 'border-ink bg-primary-soft text-ink shadow-hard-sm'
                    : 'border-line bg-paper text-ink-soft hover:border-ink hover:text-ink'
                }`}
                onClick={() => toggleSubject(item.id)}
              >
                {item.shortName}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-[0.78rem] font-extrabold text-ink-soft">Questions per duel</span>
          <input
            className={input}
            type="number"
            min={3}
            max={20}
            value={questionCount}
            onChange={(event) => setQuestionCount(event.target.value)}
          />
        </label>
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-[0.78rem] font-extrabold text-ink-soft">Seconds per question</span>
          <input
            className={input}
            type="number"
            min={5}
            max={60}
            value={seconds}
            onChange={(event) => setSeconds(event.target.value)}
          />
        </label>
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-[0.78rem] font-extrabold text-ink-soft">Base points</span>
          <input
            className={input}
            type="number"
            min={100}
            max={10000}
            step={100}
            value={basePoints}
            onChange={(event) => setBasePoints(event.target.value)}
          />
        </label>
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-[0.78rem] font-extrabold text-ink-soft">Max speed bonus</span>
          <input
            className={input}
            type="number"
            min={0}
            max={5000}
            step={100}
            value={speedBonus}
            onChange={(event) => setSpeedBonus(event.target.value)}
          />
        </label>
      </div>

      {error ? <p className={`${formError} mt-3`} role="alert">{error}</p> : null}
      {saved ? <p className="mt-3 text-sm font-extrabold text-success">{saved}</p> : null}
      <button
        type="button"
        className={`${btn('primary')} mt-4`}
        disabled={saving || subjects.length === 0}
        onClick={() => void save()}
      >
        <Save size={17} /> {saving ? 'Saving…' : 'Save duel rules'}
      </button>
    </section>
  );
}

export function Admin() {
  const { state, reload, trackEvent } = useApp();
  const profile = state.profile!;

  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bootstrap, setBootstrap] = useState<'checking' | 'claimable' | 'closed'>('checking');
  const [claiming, setClaiming] = useState(false);
  const [query, setQuery] = useState('');
  const [eventType, setEventType] = useState('all');
  const [roleBusy, setRoleBusy] = useState<string | null>(null);
  const [roleError, setRoleError] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [visible, setVisible] = useState(60);

  const loadData = useCallback(async () => {
    if (profile.role !== 'admin') {
      setBootstrap('checking');
      try {
        const canClaim = await canClaimFirstAdmin();
        setBootstrap(canClaim ? 'claimable' : 'closed');
        setError('');
      } catch (err) {
        setBootstrap('closed');
        setError(err instanceof Error ? err.message : 'Could not check admin setup.');
      }
      return;
    }

    setLoading(true);
    setError('');
    try {
      setData(await fetchAdminOverview());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load admin data.');
    } finally {
      setLoading(false);
    }
  }, [profile.role]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const usernames = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of data?.profiles ?? []) map.set(item.usernameKey, `@${item.username}`);
    return map;
  }, [data?.profiles]);

  const displayUser = useCallback(
    (key: string) => usernames.get(key) ?? `@${key}`,
    [usernames],
  );

  const q = query.trim().toLowerCase();

  const filteredActivity = useMemo(() => {
    return (data?.activity ?? []).filter((event) => {
      if (eventType !== 'all' && event.type !== eventType) return false;
      if (!q) return true;
      return (
        matches(event.summary, q) ||
        matches(event.type, q) ||
        matches(eventLabel(event.type), q) ||
        matches(event.usernameKey, q) ||
        matches(displayUser(event.usernameKey), q) ||
        matches(JSON.stringify(event.detail ?? {}), q)
      );
    });
  }, [data?.activity, eventType, q, displayUser]);

  const eventTypes = useMemo(() => {
    const types = new Set<string>();
    for (const event of data?.activity ?? []) types.add(event.type);
    return [...types].sort();
  }, [data?.activity]);

  const filteredProfiles = useMemo(() => {
    return (data?.profiles ?? []).filter((item) => {
      if (!q) return true;
      return (
        matches(item.username, q) ||
        matches(item.usernameKey, q) ||
        matches(item.role, q) ||
        matches(item.subjects.map(subjectName).join(' '), q)
      );
    });
  }, [data?.profiles, q]);

  const filteredLogs = useMemo(() => {
    return (data?.learningLogs ?? []).filter((log) => {
      if (!q) return true;
      return (
        matches(log.usernameKey, q) ||
        matches(displayUser(log.usernameKey), q) ||
        matches(subjectName(log.subject), q) ||
        matches(SUBJECTS[log.subject]?.name ?? log.subject, q) ||
        matches(log.topic, q) ||
        matches(log.learned, q)
      );
    });
  }, [data?.learningLogs, q, displayUser]);

  const filteredTopics = useMemo(() => {
    return (data?.topicAttempts ?? []).filter((attempt) => {
      if (!q) return true;
      return (
        matches(attempt.usernameKey, q) ||
        matches(displayUser(attempt.usernameKey), q) ||
        matches(subjectName(attempt.subject), q) ||
        matches(attempt.topic, q)
      );
    });
  }, [data?.topicAttempts, q, displayUser]);

  const filteredExams = useMemo(() => {
    return (data?.examAttempts ?? []).filter((attempt) => {
      if (!q) return true;
      return (
        matches(attempt.usernameKey, q) ||
        matches(displayUser(attempt.usernameKey), q) ||
        matches(attempt.subjects.map(subjectName).join(' '), q) ||
        matches(normalizeMode(attempt), q)
      );
    });
  }, [data?.examAttempts, q, displayUser]);

  const filteredQuizzes = useMemo(() => {
    return (data?.quizAttempts ?? []).filter((attempt) => {
      if (!q) return true;
      return matches(attempt.usernameKey, q) || matches(displayUser(attempt.usernameKey), q);
    });
  }, [data?.quizAttempts, q, displayUser]);

  const filteredFlashcards = useMemo(() => {
    return (data?.flashcardSessions ?? []).filter((session) => {
      if (!q) return true;
      return (
        matches(session.usernameKey, q) ||
        matches(displayUser(session.usernameKey), q) ||
        matches(session.label, q) ||
        matches(session.subjects.map(subjectName).join(' '), q)
      );
    });
  }, [data?.flashcardSessions, q, displayUser]);

  const chooseTab = (next: AdminTab) => {
    setTab(next);
    setQuery('');
    setEventType('all');
    setExpandedId(null);
    setVisible(60);
  };

  const handleClaim = async () => {
    setClaiming(true);
    setError('');
    try {
      await claimFirstAdmin();
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not make this account an admin.');
    } finally {
      setClaiming(false);
    }
  };

  const handleRoleChange = async (item: AdminProfile, role: UserRole) => {
    if (role === item.role) return;
    setRoleBusy(item.usernameKey);
    setRoleError('');
    try {
      const result = await setUserRole(item.usernameKey, role);
      setData((previous) =>
        previous
          ? {
              ...previous,
              profiles: previous.profiles.map((entry) =>
                entry.usernameKey === result.usernameKey ? { ...entry, role: result.role } : entry,
              ),
            }
          : previous,
      );
      void trackEvent('admin_action', `Set @${item.username} role to ${role}`, {
        username: item.username,
        role,
      });
      await loadData();
    } catch (err) {
      setRoleError(err instanceof Error ? err.message : 'Could not change this role.');
    } finally {
      setRoleBusy(null);
    }
  };

  const header = (
    <header className={pageHeader}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className={eyebrow}>
            <ShieldCheck size={14} /> Admin control room
          </span>
          <h1 className={pageTitle}>Everything happening on MyExamPrep.</h1>
          <p className={pageSub}>
            See every account, login, page visit, learning note, topic check, exam, Daily Spark, flashcard round, video
            view and syllabus download in one place.
          </p>
        </div>
        {profile.role === 'admin' ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className={howTime}>Updated {fmtWhen(data?.generatedAt)}</span>
            <button type="button" className={btn('paper', 'sm')} onClick={() => void loadData()} disabled={loading}>
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );

  if (profile.role !== 'admin') {
    return (
      <div className={page}>
        {header}
        {error ? <p className={`${formError} mb-4`} role="alert">{error}</p> : null}
        {bootstrap === 'checking' ? (
          <section className={`${card} flex items-center gap-3 p-6`} role="status">
            <RefreshCw size={20} className="animate-spin text-link" />
            <span className="font-semibold text-ink-soft">Checking admin setup…</span>
          </section>
        ) : bootstrap === 'claimable' ? (
          <section className={`${card} p-6 sm:p-8`}>
            <span className="inline-flex size-12 items-center justify-center rounded-2xl border-2 border-ink bg-yellow text-on-accent">
              <ShieldCheck size={24} />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold text-ink">No admin account exists yet.</h2>
            <p className="mt-2 max-w-[620px] text-[0.96rem] font-medium leading-normal text-ink-soft">
              The first account that claims admin gets full access to this panel. After that, only an admin can promote
              or demote another account. Your account <strong className="text-ink">@{profile.username}</strong> will
              become the admin.
            </p>
            <button type="button" className={`${btn('primary')} mt-4`} onClick={() => void handleClaim()} disabled={claiming}>
              <ShieldCheck size={17} /> {claiming ? 'Setting up…' : 'Make this account admin'}
            </button>
          </section>
        ) : (
          <section className={`${card} p-6 sm:p-8`}>
            <span className="inline-flex size-12 items-center justify-center rounded-2xl border-2 border-ink bg-surface-muted">
              <Lock size={24} />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold text-ink">Admin access only.</h2>
            <p className="mt-2 max-w-[620px] text-[0.96rem] font-medium leading-normal text-ink-soft">
              Your account role is <strong className="text-ink">Learner</strong>. Ask an admin to change your role to
              Admin from the Learners tab, then log in again.
            </p>
            <Link to="/" className={`${btn('primary')} mt-4`}>
              <ArrowLeft size={17} /> Back to Home
            </Link>
          </section>
        )}
      </div>
    );
  }

  const stats = data?.stats;
  const learnerCount = stats?.learners ?? 0;

  const statCards: { label: string; value: string | number; hint: string; icon: ReactNode; box: string }[] = [
    {
      label: 'Learners',
      value: learnerCount,
      hint: `${stats?.admins ?? 0} admin${(stats?.admins ?? 0) === 1 ? '' : 's'}`,
      icon: <GraduationCap size={23} />,
      box: 'bg-lime-soft',
    },
    {
      label: 'Active sessions',
      value: stats?.activeSessions ?? 0,
      hint: 'Signed in now',
      icon: <Users size={23} />,
      box: 'bg-purple-soft',
    },
    {
      label: 'Events today',
      value: stats?.eventsToday ?? 0,
      hint: 'All tracked actions',
      icon: <Activity size={23} />,
      box: 'bg-orange-soft',
    },
    {
      label: 'Learning logs',
      value: data?.learningLogs.length ?? 0,
      hint: `${data?.topicAttempts.length ?? 0} topic checks`,
      icon: <BookOpen size={23} />,
      box: 'bg-yellow-soft',
    },
    {
      label: 'Exams taken',
      value: data?.examAttempts.length ?? 0,
      hint: 'Full and single subject',
      icon: <Timer size={23} />,
      box: 'bg-pink-soft',
    },
    {
      label: 'Daily Sparks',
      value: data?.quizAttempts.length ?? 0,
      hint: 'Quiz attempts',
      icon: <Zap size={23} />,
      box: 'bg-yellow-soft',
    },
    {
      label: 'Flashcard rounds',
      value: data?.flashcardSessions.length ?? 0,
      hint: 'All pools',
      icon: <Layers size={23} />,
      box: 'bg-primary-soft',
    },
    {
      label: 'Tracked events',
      value: data?.activity.length ?? 0,
      hint: 'Everything in the feed',
      icon: <BarChart3 size={23} />,
      box: 'bg-surface-muted',
    },
  ];

  const tabs: { id: AdminTab; label: string; icon: ReactNode; count: number }[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 size={16} />, count: data?.profiles.length ?? 0 },
    { id: 'activity', label: 'Live activity', icon: <Activity size={16} />, count: data?.activity.length ?? 0 },
    { id: 'learners', label: 'Learners', icon: <Users size={16} />, count: data?.profiles.length ?? 0 },
    {
      id: 'learning',
      label: 'Learning & checks',
      icon: <BookOpen size={16} />,
      count: (data?.learningLogs.length ?? 0) + (data?.topicAttempts.length ?? 0),
    },
    { id: 'exams', label: 'Exams', icon: <Timer size={16} />, count: data?.examAttempts.length ?? 0 },
    {
      id: 'practice',
      label: 'Sparks & cards',
      icon: <Zap size={16} />,
      count: (data?.quizAttempts.length ?? 0) + (data?.flashcardSessions.length ?? 0),
    },
    {
      id: 'duels',
      label: 'Duels',
      icon: <Swords size={16} />,
      count: data?.duelResults.length ?? 0,
    },
  ];

  const showMore = (total: number) =>
    total > visible ? (
      <div className="mt-3 flex justify-center">
        <button type="button" className={btn('paper', 'sm')} onClick={() => setVisible((value) => value + 60)}>
          Show more ({Math.min(60, total - visible)} of {total - visible} left)
        </button>
      </div>
    ) : null;

  return (
    <div className={page}>
      {header}

      {error ? (
        <div className={`${formError} mb-4 flex-wrap items-center justify-between`} role="alert">
          <span>{error}</span>
          <button type="button" className={btn('paper', 'sm')} onClick={() => void loadData()}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Admin summary">
        {statCards.map((item) => (
          <article className={statCard} key={item.label}>
            <span className={`inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border-2 border-ink ${item.box}`}>
              {item.icon}
            </span>
            <div className="min-w-0">
              <div className="font-display text-2xl font-bold leading-none text-ink">
                {loading && !data ? '—' : item.value}
              </div>
              <div className="mt-1 text-sm font-extrabold text-ink">{item.label}</div>
              <small className="block truncate text-xs font-bold text-ink-soft">{item.hint}</small>
            </div>
          </article>
        ))}
      </section>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`inline-flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2.5 font-display text-sm font-semibold transition-colors ${
                active
                  ? 'border-ink bg-primary-soft text-ink shadow-hard-sm'
                  : 'border-line bg-paper text-ink-soft hover:border-ink hover:text-ink'
              }`}
              onClick={() => chooseTab(item.id)}
            >
              {item.icon}
              {item.label}
              <span className="rounded-full border border-line bg-surface-muted px-1.5 py-0.5 text-[0.68rem] font-extrabold text-ink-soft">
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {loading && !data ? (
        <section className={`${card} mt-4 flex items-center gap-3 p-6`} role="status">
          <RefreshCw size={20} className="animate-spin text-link" />
          <span className="font-semibold text-ink-soft">Loading every record…</span>
        </section>
      ) : null}

      {!loading && !data && !error ? (
        <div className="mt-4">
          <EmptyAdmin title="No admin data yet." text="Refresh to load accounts and activity." />
        </div>
      ) : null}

      {data && tab === 'overview' ? (
        <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1.15fr_1fr]">
          <section className={`${card} p-5 sm:p-6`}>
            <div className={sectionHead}>
              <div>
                <span className={miniKicker}>
                  <Activity size={14} /> Live feed
                </span>
                <h2 className={sectionTitle}>Latest activity</h2>
              </div>
              <button type="button" className={btn('paper', 'sm')} onClick={() => chooseTab('activity')}>
                See all {data.activity.length}
              </button>
            </div>
            {data.activity.length === 0 ? (
              <EmptyAdmin title="No activity yet." text="Actions by learners will appear here as they use the app." />
            ) : (
              <div className="flex flex-col gap-2">
                {data.activity.slice(0, 12).map((event) => (
                  <EventRow key={event.id} event={event} username={displayUser(event.usernameKey)} />
                ))}
              </div>
            )}
          </section>

          <div className="flex flex-col gap-4">
            <section className={`${card} p-5 sm:p-6`}>
              <div className={sectionHead}>
                <div>
                  <span className={miniKicker}>
                    <Users size={14} /> Accounts
                  </span>
                  <h2 className={sectionTitle}>Newest learners</h2>
                </div>
                <button type="button" className={btn('paper', 'sm')} onClick={() => chooseTab('learners')}>
                  All learners
                </button>
              </div>
              {data.profiles.length === 0 ? (
                <EmptyAdmin title="No accounts yet." text="New sign-ups will show here." />
              ) : (
                <div className="flex flex-col gap-2.5">
                  {data.profiles.slice(0, 5).map((item) => (
                    <div className="flex items-center gap-2.5 rounded-2xl border-2 border-line bg-surface-soft p-2.5" key={item.usernameKey}>
                      <Avatar id={item.avatar} size={40} />
                      <div className="min-w-0 flex-1">
                        <strong className="block truncate font-display text-sm font-semibold text-ink">@{item.username}</strong>
                        <span className="block truncate text-xs font-bold text-ink-soft">
                          {item.subjects.map(subjectName).join(' · ')}
                        </span>
                      </div>
                      <span className={`${badge} ${item.role === 'admin' ? 'bg-yellow-soft' : 'bg-paper'}`}>
                        {item.role === 'admin' ? 'Admin' : 'Learner'}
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
                    <Timer size={14} /> Exams
                  </span>
                  <h2 className={sectionTitle}>Latest exam attempts</h2>
                </div>
                <button type="button" className={btn('paper', 'sm')} onClick={() => chooseTab('exams')}>
                  All exams
                </button>
              </div>
              {data.examAttempts.length === 0 ? (
                <EmptyAdmin title="No exams yet." text="Submitted mock exams will appear here." />
              ) : (
                <div className="flex flex-col gap-2.5">
                  {data.examAttempts.slice(0, 5).map((attempt) => {
                    const single = normalizeMode(attempt) === 'single';
                    return (
                      <div className="rounded-2xl border-2 border-line bg-surface-soft p-2.5" key={attempt.id}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="font-display text-sm font-semibold text-ink">
                            {displayUser(attempt.usernameKey)}
                          </strong>
                          <span className={`${badge} bg-lime-soft`}>
                            {attempt.scaledScore}/{single ? 100 : 400}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-ink-soft">
                          {attempt.subjects.map(subjectName).join(' · ')} · {fmtWhen(attempt.createdAt)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      ) : null}

      {data && tab === 'activity' ? (
        <section className={`${card} mt-4 p-5 sm:p-6`}>
          <div className={sectionHead}>
            <div>
              <span className={miniKicker}>
                <Activity size={14} /> Full event history
              </span>
              <h2 className={sectionTitle}>Live activity</h2>
            </div>
            <span className={howTime}>
              {filteredActivity.length} of {data.activity.length} events
            </span>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex flex-1 items-center">
              <Search size={17} className="pointer-events-none absolute left-3.5 text-ink-soft" aria-hidden="true" />
              <input
                className={`${input} pl-10`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by learner, action, page or detail…"
                aria-label="Search activity"
              />
            </div>
            <select
              className={`${input} cursor-pointer sm:w-[230px]`}
              value={eventType}
              onChange={(event) => setEventType(event.target.value)}
              aria-label="Filter event type"
            >
              <option value="all">All event types</option>
              {eventTypes.map((type) => (
                <option key={type} value={type}>
                  {eventLabel(type)}
                </option>
              ))}
            </select>
          </div>
          {filteredActivity.length === 0 ? (
            <div className="mt-4">
              <EmptyAdmin title="No matching activity." text="Change the filter or search text to see more events." />
            </div>
          ) : (
            <>
              <div className="mt-4 flex flex-col gap-2">
                {filteredActivity.slice(0, visible).map((event) => (
                  <EventRow key={event.id} event={event} username={displayUser(event.usernameKey)} />
                ))}
              </div>
              {showMore(filteredActivity.length)}
            </>
          )}
        </section>
      ) : null}

      {data && tab === 'learners' ? (
        <section className="mt-4">
          <div className={`${card} p-5 sm:p-6`}>
            <div className={sectionHead}>
              <div>
                <span className={miniKicker}>
                  <Users size={14} /> Accounts and roles
                </span>
                <h2 className={sectionTitle}>Every learner</h2>
              </div>
              <span className={howTime}>
                {filteredProfiles.length} of {data.profiles.length} accounts
              </span>
            </div>
            <div className="relative flex items-center">
              <Search size={17} className="pointer-events-none absolute left-3.5 text-ink-soft" aria-hidden="true" />
              <input
                className={`${input} pl-10`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search username, role or subject…"
                aria-label="Search learners"
              />
            </div>
            {roleError ? <p className={`${formError} mt-3`} role="alert">{roleError}</p> : null}
          </div>

          {filteredProfiles.length === 0 ? (
            <div className="mt-4">
              <EmptyAdmin title="No matching learners." text="Try a different username or subject." />
            </div>
          ) : (
            <>
              <div className="mt-3 grid gap-3">
                {filteredProfiles.slice(0, visible).map((item) => {
                  const isSelf = item.usernameKey === profile.username.toLowerCase();
                  const sessionCount = data.sessions.filter((session) => session.usernameKey === item.usernameKey).length;
                  return (
                    <article className={`${card} p-4 sm:p-5`} key={item.usernameKey}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar id={item.avatar} size={48} />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-lg font-semibold leading-tight text-ink">@{item.username}</h3>
                              <span className={`${badge} ${item.role === 'admin' ? 'bg-yellow-soft' : 'bg-surface-soft'}`}>
                                {item.role === 'admin' ? 'Admin' : 'Learner'}
                              </span>
                              {isSelf ? <span className={`${badge} bg-primary-soft`}>You</span> : null}
                            </div>
                            <p className="mt-0.5 text-xs font-bold text-ink-soft">
                              Joined {fmtWhen(item.createdAt)} · Last active {fmtWhen(item.lastActiveAt)}
                            </p>
                          </div>
                        </div>
                        <label className="flex items-center gap-2 text-xs font-extrabold text-ink-soft">
                          Role
                          <select
                            className="cursor-pointer rounded-xl border-2 border-ink bg-paper px-2.5 py-2 font-display text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-55"
                            value={item.role}
                            disabled={roleBusy === item.usernameKey || isSelf}
                            title={isSelf ? 'You cannot change your own role.' : `Change ${item.username}'s role`}
                            onChange={(event) => void handleRoleChange(item, event.target.value as UserRole)}
                          >
                            <option value="learner">Learner</option>
                            <option value="admin">Admin</option>
                          </select>
                        </label>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.subjects.map((subject) => (
                          <SubjectChip key={subject} subject={subject} />
                        ))}
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                        {[
                          { label: 'Logs', value: item.learningLogs },
                          { label: 'Checks', value: item.topicAttempts },
                          { label: 'Exams', value: item.examAttempts },
                          { label: 'Sparks', value: item.quizAttempts },
                          { label: 'Card rounds', value: item.flashcardSessions },
                        ].map((stat) => (
                          <div className="rounded-xl border-2 border-line bg-surface-soft px-2.5 py-2 text-center" key={stat.label}>
                            <strong className="block font-display text-lg font-bold leading-none text-ink">{stat.value}</strong>
                            <span className="mt-1 block text-[0.68rem] font-extrabold text-ink-soft">{stat.label}</span>
                          </div>
                        ))}
                      </div>

                      <details className="mt-3 rounded-2xl border-2 border-line bg-surface-soft p-3">
                        <summary className="cursor-pointer font-display text-sm font-semibold text-link">
                          Full account details
                        </summary>
                        <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                          {[
                            ['Username key', item.usernameKey],
                            ['Avatar', AVATAR_MAP[item.avatar]?.name ?? item.avatar],
                            ['Theme', item.theme ?? 'System default'],
                            ['Install prompt dismissed', item.installPromptDismissed ? 'Yes' : 'No'],
                            ['Quiz prompt date', item.quizPromptDate ?? 'None'],
                            ['Flashcards answered', String(item.flashcardsAnswered)],
                            ['Flashcard high score', String(item.flashcardsHighScore)],
                            ['Updated', fmtWhen(item.updatedAt)],
                            ['Saved sessions', String(sessionCount)],
                            ['Role', item.role],
                          ].map(([label, value]) => (
                            <div className="rounded-xl border border-line bg-paper px-2.5 py-2" key={label}>
                              <dt className="font-extrabold text-ink-soft">{label}</dt>
                              <dd className="mt-0.5 break-words font-semibold text-ink">{value}</dd>
                            </div>
                          ))}
                        </dl>
                      </details>
                    </article>
                  );
                })}
              </div>
              {showMore(filteredProfiles.length)}
            </>
          )}
        </section>
      ) : null}

      {data && tab === 'learning' ? (
        <div className="mt-4 grid items-start gap-4 xl:grid-cols-2">
          <section className={`${card} p-5 sm:p-6`}>
            <div className={sectionHead}>
              <div>
                <span className={miniKicker}>
                  <BookOpen size={14} /> Learning journal
                </span>
                <h2 className={sectionTitle}>Every learning log</h2>
              </div>
              <span className={howTime}>
                {filteredLogs.length} of {data.learningLogs.length}
              </span>
            </div>
            <div className="relative flex items-center">
              <Search size={17} className="pointer-events-none absolute left-3.5 text-ink-soft" aria-hidden="true" />
              <input
                className={`${input} pl-10`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search learner, subject, topic or note…"
                aria-label="Search learning logs"
              />
            </div>
            {filteredLogs.length === 0 ? (
              <div className="mt-4">
                <EmptyAdmin title="No learning logs found." text="Learner notes will appear here as soon as they save one." />
              </div>
            ) : (
              <>
                <div className="mt-3 flex flex-col gap-2.5">
                  {filteredLogs.slice(0, visible).map((log: AdminLearningLog) => (
                    <article className="rounded-2xl border-2 border-line bg-surface-soft p-3" key={log.id}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <strong className="font-display text-sm font-semibold text-ink">{displayUser(log.usernameKey)}</strong>
                          <SubjectChip subject={log.subject} subtle />
                          <span className={topicChip}>{log.topic}</span>
                        </div>
                        <span className="text-xs font-bold text-ink-soft">{fmtWhen(log.createdAt)}</span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm font-semibold leading-normal text-ink">
                        {log.learned}
                      </p>
                      <p className="mt-1.5 text-xs font-bold text-ink-soft">
                        Confidence: {log.confidence} · Log date: {log.date} · ID: {log.id}
                      </p>
                    </article>
                  ))}
                </div>
                {showMore(filteredLogs.length)}
              </>
            )}
          </section>

          <section className={`${card} p-5 sm:p-6`}>
            <div className={sectionHead}>
              <div>
                <span className={miniKicker}>
                  <Target size={14} /> Topic checks
                </span>
                <h2 className={sectionTitle}>Every topic check</h2>
              </div>
              <span className={howTime}>
                {filteredTopics.length} of {data.topicAttempts.length}
              </span>
            </div>
            {filteredTopics.length === 0 ? (
              <EmptyAdmin title="No topic checks found." text="Completed topic checks will appear here." />
            ) : (
              <>
                <div className="flex flex-col gap-2.5">
                  {filteredTopics.slice(0, visible).map((attempt: AdminTopicAttempt) => (
                    <article className="rounded-2xl border-2 border-line bg-surface-soft p-3" key={attempt.id}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <strong className="font-display text-sm font-semibold text-ink">
                              {displayUser(attempt.usernameKey)}
                            </strong>
                            <SubjectChip subject={attempt.subject} subtle />
                            <span className={topicChip}>{attempt.topic}</span>
                          </div>
                          <p className="mt-1 text-xs font-bold text-ink-soft">
                            {fmtWhen(attempt.createdAt)} · {attempt.score}/{attempt.total} correct (
                            {attempt.total > 0 ? Math.round((attempt.score / attempt.total) * 100) : 0}%)
                          </p>
                        </div>
                        <AnswerToggle
                          id={attempt.id}
                          expandedId={expandedId}
                          onToggle={setExpandedId}
                          count={attempt.answers.length}
                        />
                      </div>
                      {expandedId === attempt.id ? <AnswerList answers={attempt.answers} /> : null}
                    </article>
                  ))}
                </div>
                {showMore(filteredTopics.length)}
              </>
            )}
          </section>
        </div>
      ) : null}

      {data && tab === 'exams' ? (
        <section className={`${card} mt-4 p-5 sm:p-6`}>
          <div className={sectionHead}>
            <div>
              <span className={miniKicker}>
                <Timer size={14} /> Mock exams
              </span>
              <h2 className={sectionTitle}>Every exam attempt</h2>
            </div>
            <span className={howTime}>
              {filteredExams.length} of {data.examAttempts.length}
            </span>
          </div>
          <div className="relative flex items-center">
            <Search size={17} className="pointer-events-none absolute left-3.5 text-ink-soft" aria-hidden="true" />
            <input
              className={`${input} pl-10`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search learner, subject or exam mode…"
              aria-label="Search exam attempts"
            />
          </div>
          {filteredExams.length === 0 ? (
            <div className="mt-4">
              <EmptyAdmin title="No exam attempts found." text="Full and single-subject mock exams will show here when submitted." />
            </div>
          ) : (
            <>
              <div className="mt-3 flex flex-col gap-2.5">
                {filteredExams.slice(0, visible).map((attempt: AdminExamAttempt) => {
                  const single = normalizeMode(attempt) === 'single';
                  return (
                    <article className="rounded-2xl border-2 border-line bg-surface-soft p-3.5" key={attempt.id}>
                      <div className="flex flex-wrap items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <strong className="font-display text-base font-semibold text-ink">
                              {displayUser(attempt.usernameKey)}
                            </strong>
                            <span className={`${badge} ${single ? 'bg-yellow-soft' : 'bg-purple-soft'}`}>
                              {single ? 'Single subject' : 'Full exam'}
                            </span>
                            <span className={`${badge} bg-lime-soft`}>
                              {attempt.scaledScore}/{single ? 100 : 400}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-bold text-ink-soft">
                            {fmtWhen(attempt.createdAt)} · Raw {attempt.rawScore}/{attempt.total} · Time{' '}
                            {formatClock(attempt.durationSeconds)} · Exam date {attempt.date}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {attempt.perSubject.map((item) => (
                              <span className={topicChip} key={item.subject}>
                                {subjectName(item.subject)}: {item.correct}/{item.total} ({item.scaled}%)
                              </span>
                            ))}
                          </div>
                        </div>
                        <AnswerToggle
                          id={attempt.id}
                          expandedId={expandedId}
                          onToggle={setExpandedId}
                          count={attempt.answers.length}
                        />
                      </div>
                      {expandedId === attempt.id ? (
                        <>
                          <p className="mt-2 text-xs font-bold text-ink-soft">Attempt ID: {attempt.id}</p>
                          <AnswerList answers={attempt.answers} />
                        </>
                      ) : null}
                    </article>
                  );
                })}
              </div>
              {showMore(filteredExams.length)}
            </>
          )}
        </section>
      ) : null}

      {data && tab === 'practice' ? (
        <div className="mt-4 grid items-start gap-4 xl:grid-cols-2">
          <section className={`${card} p-5 sm:p-6`}>
            <div className={sectionHead}>
              <div>
                <span className={miniKicker}>
                  <Zap size={14} /> Daily Sparks
                </span>
                <h2 className={sectionTitle}>Every quiz attempt</h2>
              </div>
              <span className={howTime}>
                {filteredQuizzes.length} of {data.quizAttempts.length}
              </span>
            </div>
            <div className="relative flex items-center">
              <Search size={17} className="pointer-events-none absolute left-3.5 text-ink-soft" aria-hidden="true" />
              <input
                className={`${input} pl-10`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search learner…"
                aria-label="Search quiz attempts"
              />
            </div>
            {filteredQuizzes.length === 0 ? (
              <div className="mt-4">
                <EmptyAdmin title="No Daily Sparks found." text="Completed 10-question quizzes will appear here." />
              </div>
            ) : (
              <>
                <div className="mt-3 flex flex-col gap-2.5">
                  {filteredQuizzes.slice(0, visible).map((attempt: AdminQuizAttempt) => (
                    <article className="rounded-2xl border-2 border-line bg-surface-soft p-3" key={attempt.id}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <strong className="font-display text-sm font-semibold text-ink">
                              {displayUser(attempt.usernameKey)}
                            </strong>
                            <span className={`${badge} bg-yellow-soft`}>
                              {attempt.score}/{attempt.total}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-bold text-ink-soft">
                            {fmtWhen(attempt.createdAt)} · Quiz date {attempt.date}
                          </p>
                        </div>
                        <AnswerToggle
                          id={attempt.id}
                          expandedId={expandedId}
                          onToggle={setExpandedId}
                          count={attempt.answers.length}
                        />
                      </div>
                      {expandedId === attempt.id ? <AnswerList answers={attempt.answers} /> : null}
                    </article>
                  ))}
                </div>
                {showMore(filteredQuizzes.length)}
              </>
            )}
          </section>

          <section className={`${card} p-5 sm:p-6`}>
            <div className={sectionHead}>
              <div>
                <span className={miniKicker}>
                  <Layers size={14} /> Flashcards
                </span>
                <h2 className={sectionTitle}>Every flashcard round</h2>
              </div>
              <span className={howTime}>
                {filteredFlashcards.length} of {data.flashcardSessions.length}
              </span>
            </div>
            {filteredFlashcards.length === 0 ? (
              <EmptyAdmin title="No flashcard rounds found." text="Finished flashcard sessions will appear here." />
            ) : (
              <>
                <div className="flex flex-col gap-2.5">
                  {filteredFlashcards.slice(0, visible).map((session) => (
                    <article className="rounded-2xl border-2 border-line bg-surface-soft p-3" key={session.id}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <strong className="font-display text-sm font-semibold text-ink">
                            {displayUser(session.usernameKey)}
                          </strong>
                          <span className={`${badge} bg-pink-soft`}>{session.label}</span>
                        </div>
                        <span className={topicChip}>
                          {session.score}/{session.answered} correct
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs font-bold text-ink-soft">
                        {fmtWhen(session.createdAt)} · {session.subjects.map(subjectName).join(' · ')} · Time{' '}
                        {formatClock(session.durationSeconds)}
                      </p>
                    </article>
                  ))}
                </div>
                {showMore(filteredFlashcards.length)}
              </>
            )}
          </section>
        </div>
      ) : null}

      {data && tab === 'duels' ? (
        <div className="mt-4 flex flex-col gap-4">
          <DuelSettingsForm initial={data.duelSettings} />

          <div className="grid items-start gap-4 xl:grid-cols-2">
            <section className={`${card} p-5 sm:p-6`}>
              <div className={sectionHead}>
                <div>
                  <span className={miniKicker}>
                    <Swords size={14} /> Duel rooms
                  </span>
                  <h2 className={sectionTitle}>Every duel room</h2>
                </div>
                <span className={howTime}>{data.duelRooms.length} rooms</span>
              </div>
              {data.duelRooms.length === 0 ? (
                <EmptyAdmin title="No duel rooms yet." text="Rooms opened by learners will appear here with their players and status." />
              ) : (
                <div className="flex flex-col gap-2.5">
                  {data.duelRooms.slice(0, visible).map((room) => {
                    const roomPlayers = data.duelPlayers.filter((player) => player.roomId === room.id);
                    const roomInvites = data.duelInvites.filter((invite) => invite.roomId === room.id);
                    const roomResults = data.duelResults.filter((result) => result.roomId === room.id);
                    return (
                      <article className="rounded-2xl border-2 border-line bg-surface-soft p-3.5" key={room.id}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <strong className="font-display text-base font-semibold text-ink">Room {room.code}</strong>
                            <SubjectChip subject={room.subject} subtle />
                            <span
                              className={`${badge} ${
                                room.status === 'playing'
                                  ? 'bg-pink-soft'
                                  : room.status === 'finished'
                                    ? 'bg-lime-soft'
                                    : room.status === 'waiting'
                                      ? 'bg-yellow-soft'
                                      : 'bg-surface-muted'
                              }`}
                            >
                              {room.status}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-ink-soft">{fmtWhen(room.createdAt)}</span>
                        </div>
                        <p className="mt-1.5 text-xs font-bold text-ink-soft">
                          Host {displayUser(room.hostKey)} · {room.questionCount} questions ·{' '}
                          {room.secondsPerQuestion}s each · {room.basePoints} base · {room.speedBonus} speed
                        </p>
                        <p className="mt-1.5 text-xs font-semibold text-ink">
                          Players: {roomPlayers.length ? roomPlayers.map((player) => displayUser(player.usernameKey)).join(', ') : 'None'}
                        </p>
                        {roomInvites.length ? (
                          <p className="mt-1 text-xs font-semibold text-ink-soft">
                            Invites: {roomInvites.map((invite) => `${displayUser(invite.toKey)} (${invite.status})`).join(', ')}
                          </p>
                        ) : null}
                        {roomResults.length ? (
                          <p className="mt-1 text-xs font-semibold text-ink-soft">
                            Results: {roomResults.map((result) => `${displayUser(result.usernameKey)} #${result.placement} · ${result.score}`).join(' | ')}
                          </p>
                        ) : null}
                      </article>
                    );
                  })}
                  {showMore(data.duelRooms.length)}
                </div>
              )}
            </section>

            <section className={`${card} p-5 sm:p-6`}>
              <div className={sectionHead}>
                <div>
                  <span className={miniKicker}>
                    <Trophy size={14} /> Duel results
                  </span>
                  <h2 className={sectionTitle}>Every finished duel result</h2>
                </div>
                <span className={howTime}>{data.duelResults.length} results</span>
              </div>
              {data.duelResults.length === 0 ? (
                <EmptyAdmin title="No duel results yet." text="Finished duels will show each learner's score and placement here." />
              ) : (
                <div className="flex flex-col gap-2.5">
                  {data.duelResults.slice(0, visible).map((result) => (
                    <article className="rounded-2xl border-2 border-line bg-surface-soft p-3" key={result.id}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <strong className="font-display text-sm font-semibold text-ink">
                            {displayUser(result.usernameKey)}
                          </strong>
                          <SubjectChip subject={result.subject} subtle />
                          <span className={`${badge} ${result.placement === 1 ? 'bg-yellow-soft' : 'bg-paper'}`}>
                            #{result.placement}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-ink-soft">{fmtWhen(result.playedAt)}</span>
                      </div>
                      <p className="mt-1 text-xs font-bold text-ink-soft">
                        {result.score} points · {result.correct}/{result.total} correct
                      </p>
                    </article>
                  ))}
                  {showMore(data.duelResults.length)}
                </div>
              )}
            </section>
          </div>

          <section className={`${card} p-5 sm:p-6`}>
            <div className={sectionHead}>
              <div>
                <span className={miniKicker}>
                  <CheckCircle2 size={14} /> Duel answers
                </span>
                <h2 className={sectionTitle}>Every duel answer</h2>
              </div>
              <span className={howTime}>{data.duelAnswers.length} answers</span>
            </div>
            {data.duelAnswers.length === 0 ? (
              <EmptyAdmin title="No duel answers yet." text="Each answer will show the selected option, speed and points." />
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  {data.duelAnswers.slice(0, visible).map((answer) => (
                    <div
                      className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-line bg-surface-soft p-2.5 text-xs font-bold text-ink-soft"
                      key={`${answer.roomId}-${answer.usernameKey}-${answer.questionIndex}`}
                    >
                      <strong className="font-display text-sm font-semibold text-ink">
                        {displayUser(answer.usernameKey)}
                      </strong>
                      <span>Q{answer.questionIndex + 1}</span>
                      <span>{answer.selected === null ? 'Skipped' : `Option ${answer.selected + 1}`}</span>
                      <span className={answer.correct ? 'text-success' : 'text-danger'}>
                        {answer.correct ? 'Correct' : 'Wrong'}
                      </span>
                      <span>{answer.points} pts</span>
                      <span>{answer.ms} ms</span>
                      <span className="ml-auto">{fmtWhen(answer.createdAt)}</span>
                    </div>
                  ))}
                </div>
                {showMore(data.duelAnswers.length)}
              </>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
