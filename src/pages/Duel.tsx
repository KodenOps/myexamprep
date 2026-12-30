import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  DoorOpen,
  Medal,
  Play,
  Plus,
  RefreshCw,
  Send,
  Swords,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { Avatar, Confetti, ProgressBar, SubjectChip } from '../components/ui';
import { BANK_BY_SUBJECT, QUESTION_MAP, sampleQuestions } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import {
  DUEL_DEFAULT_RULES,
  createDuelRoom,
  fetchDuelState,
  inviteToDuel,
  leaveDuelRoom,
  respondToDuelInvite,
  startDuelRoom,
  submitDuelAnswer,
  updateDuelRoomSettings,
  type DuelLeaderRow,
  type DuelRoom,
  type DuelRules,
  type DuelState,
} from '../lib/duel';
import {
  badge,
  btn,
  card,
  emptyArt,
  emptyState,
  emptyText,
  emptyTitle,
  eyebrow,
  field,
  fieldLabel,
  formError,
  howTime,
  input,
  miniKicker,
  optionBase,
  page,
  pageHeader,
  pageSub,
  pageTitle,
  sectionHead,
  sectionTitle,
  topicChip,
} from '../lib/ui';
import { useApp } from '../store/AppStore';
import type { SubjectId } from '../types';

const OPTION_TONES = [
  'border-ink bg-pink-soft hover:bg-pink',
  'border-ink bg-purple-soft hover:bg-primary-soft',
  'border-ink bg-yellow-soft hover:bg-yellow',
  'border-ink bg-lime-soft hover:bg-lime',
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function fmtPoints(value: number): string {
  return value.toLocaleString('en-NG');
}

function placementLabel(place: number): string {
  if (place === 1) return '1st';
  if (place === 2) return '2nd';
  if (place === 3) return '3rd';
  return `${place}th`;
}

type RuleDraft = Record<keyof DuelRules, string>;

const DEFAULT_RULE_DRAFT: RuleDraft = {
  questionCount: String(DUEL_DEFAULT_RULES.questionCount),
  secondsPerQuestion: String(DUEL_DEFAULT_RULES.secondsPerQuestion),
  basePoints: String(DUEL_DEFAULT_RULES.basePoints),
  speedBonus: String(DUEL_DEFAULT_RULES.speedBonus),
};

function draftFromRoom(room: DuelRoom): RuleDraft {
  return {
    questionCount: String(room.questionCount),
    secondsPerQuestion: String(room.secondsPerQuestion),
    basePoints: String(room.basePoints),
    speedBonus: String(room.speedBonus),
  };
}

function rulesFromDraft(draft: RuleDraft): DuelRules {
  return {
    questionCount: Math.round(Number(draft.questionCount)),
    secondsPerQuestion: Math.round(Number(draft.secondsPerQuestion)),
    basePoints: Math.round(Number(draft.basePoints)),
    speedBonus: Math.round(Number(draft.speedBonus)),
  };
}

function RuleFields({
  draft,
  onChange,
  disabled,
}: {
  draft: RuleDraft;
  onChange: (next: RuleDraft) => void;
  disabled?: boolean;
}) {
  const fields: {
    key: keyof DuelRules;
    label: string;
    min: number;
    max: number;
    step: number;
  }[] = [
    { key: 'questionCount', label: 'Questions', min: 3, max: 20, step: 1 },
    { key: 'secondsPerQuestion', label: 'Seconds each', min: 5, max: 60, step: 1 },
    { key: 'basePoints', label: 'Base points', min: 100, max: 10000, step: 100 },
    { key: 'speedBonus', label: 'Speed bonus', min: 0, max: 5000, step: 100 },
  ];
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {fields.map((item) => (
        <label className="flex min-w-0 flex-col gap-1" key={item.key}>
          <span className="text-[0.7rem] font-extrabold text-ink-soft">{item.label}</span>
          <input
            className={input}
            type="number"
            min={item.min}
            max={item.max}
            step={item.step}
            value={draft[item.key]}
            disabled={disabled}
            onChange={(event) => onChange({ ...draft, [item.key]: event.target.value })}
          />
        </label>
      ))}
    </div>
  );
}

function InviteCard({
  invite,
  busy,
  onRespond,
}: {
  invite: DuelState['invites'][number];
  busy: boolean;
  onRespond: (id: string, accept: boolean) => void;
}) {
  const subject = SUBJECTS[invite.subject];
  return (
    <article className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-ink bg-yellow-soft p-3 shadow-hard-sm">
      <Avatar id={invite.hostAvatar} size={42} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold leading-snug text-ink">
          @{invite.hostUsername} invited you to a {subject?.shortName ?? invite.subject} duel
        </p>
        <p className="mt-0.5 text-xs font-bold text-ink-soft">
          Room {invite.code} · {invite.playerCount}/4 players · {invite.questionCount} questions ·{' '}
          {invite.secondsPerQuestion}s each
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className={btn('primary', 'sm')} disabled={busy} onClick={() => onRespond(invite.id, true)}>
          <CheckCircle2 size={15} /> Accept
        </button>
        <button type="button" className={btn('paper', 'sm')} disabled={busy} onClick={() => onRespond(invite.id, false)}>
          <XCircle size={15} /> Decline
        </button>
      </div>
    </article>
  );
}

function Leaderboard({ rows, me }: { rows: DuelLeaderRow[]; me: string }) {
  if (rows.length === 0) {
    return (
      <div className={emptyState}>
        <span className={emptyArt}>
          <img src="/mascots/zuri.webp" alt="" className="size-full object-cover" />
        </span>
        <div>
          <h3 className={emptyTitle}>No duels finished yet.</h3>
          <p className={emptyText}>Be the first name on the board. Create a room and invite a friend.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {rows.map((row, index) => {
        const isMe = row.usernameKey === me;
        return (
          <div
            key={row.usernameKey}
            className={`flex items-center gap-2.5 rounded-2xl border-2 p-2.5 ${
              isMe ? 'border-ink bg-primary-soft' : 'border-line bg-surface-soft'
            }`}
          >
            <span
              className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-sm font-bold ${
                index === 0 ? 'bg-yellow text-on-accent' : 'bg-paper text-ink'
              }`}
            >
              {index + 1}
            </span>
            <Avatar id={row.avatar} size={36} />
            <div className="min-w-0 flex-1">
              <strong className="block truncate font-display text-sm font-semibold text-ink">
                @{row.username} {isMe ? <span className="text-link">(you)</span> : null}
              </strong>
              <span className="block text-[0.7rem] font-bold text-ink-soft">
                {row.duels} duel{row.duels === 1 ? '' : 's'} · {row.wins} win{row.wins === 1 ? '' : 's'} · best{' '}
                {fmtPoints(row.bestScore)}
              </span>
            </div>
            <div className="text-right">
              <strong className="block font-display text-lg font-bold leading-none text-ink">
                {row.wins}
              </strong>
              <span className="text-[0.65rem] font-extrabold uppercase tracking-wide text-ink-soft">wins</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Duel() {
  const { state, trackEvent } = useApp();
  const profile = state.profile!;
  const me = profile.username.toLowerCase();

  const [data, setData] = useState<DuelState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState('');
  const [subjectChoice, setSubjectChoice] = useState<SubjectId | ''>('');
  const [createRules, setCreateRules] = useState<RuleDraft>(DEFAULT_RULE_DRAFT);
  const [roomRules, setRoomRules] = useState<RuleDraft>(DEFAULT_RULE_DRAFT);
  const [inviteName, setInviteName] = useState('');
  const [dismissedRoomId, setDismissedRoomId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Local snapshot for a smooth countdown between polls.
  const [polledAt, setPolledAt] = useState(() => Date.now());
  const [tick, setTick] = useState(() => Date.now());
  const [seenIndex, setSeenIndex] = useState<number | null>(null);
  const [answerLocked, setAnswerLocked] = useState(false);
  const [lastAnswer, setLastAnswer] = useState<{ correct: boolean; points: number; selected: number | null } | null>(
    null,
  );

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const next = await fetchDuelState();
      setData(next);
      setPolledAt(Date.now());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the duel lobby.');
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const poll = window.setInterval(() => void load(true), 1500);
    return () => window.clearInterval(poll);
  }, [load]);

  useEffect(() => {
    const timer = window.setInterval(() => setTick(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, []);

  const duelSubjects = useMemo(
    () =>
      profile.subjects
        .map((id) => SUBJECTS[id])
        .filter((meta) => meta && (BANK_BY_SUBJECT[meta.id]?.length ?? 0) >= 3),
    [profile.subjects],
  );

  useEffect(() => {
    if (subjectChoice && duelSubjects.some((item) => item.id === subjectChoice)) return;
    setSubjectChoice(duelSubjects[0]?.id ?? '');
  }, [duelSubjects, subjectChoice]);

  const room = data?.room && data.room.id !== dismissedRoomId ? data.room : null;
  const activeRoom: DuelRoom | null = room && room.status !== 'finished' ? room : null;
  const finishedRoom: DuelRoom | null = room && room.status === 'finished' ? room : null;
  const waitingRoomId = activeRoom?.status === 'waiting' ? activeRoom.id : null;

  useEffect(() => {
    if (waitingRoomId && activeRoom) setRoomRules(draftFromRoom(activeRoom));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waitingRoomId]);

  const currentIndex = room?.status === 'playing' ? (room.currentIndex ?? null) : null;
  const questionId =
    currentIndex !== null && currentIndex < room!.questionCount ? room!.questionIds[currentIndex] : undefined;
  const question = questionId ? QUESTION_MAP.get(questionId) : undefined;

  const remainingMs = useMemo(() => {
    if (!room || room.remainingMs === null) return 0;
    const drift = Math.max(0, tick - polledAt);
    return Math.max(0, room.remainingMs - drift);
  }, [room, tick, polledAt]);

  const timeUp = currentIndex !== null && remainingMs <= 0;

  // Reset local answer state when the question changes.
  useEffect(() => {
    if (currentIndex === null) {
      setSeenIndex(null);
      setAnswerLocked(false);
      setLastAnswer(null);
      return;
    }
    if (seenIndex !== currentIndex) {
      setSeenIndex(currentIndex);
      setAnswerLocked(Boolean(room?.myAnswer));
      setLastAnswer(room?.myAnswer ? { ...room.myAnswer, selected: room.myAnswer.selected } : null);
    }
  }, [currentIndex, seenIndex, room?.myAnswer]);

  const run = async (key: string, action: () => Promise<void>) => {
    setBusy(key);
    setNotice('');
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That action did not work. Try again.');
    } finally {
      setBusy('');
    }
  };

  const handleCreate = () => {
    const chosen = subjectChoice;
    if (!chosen) return;
    void run('create', async () => {
      await createDuelRoom(chosen, rulesFromDraft(createRules));
      setDismissedRoomId(null);
      void trackEvent('duel_room_created', `Opened a ${SUBJECTS[chosen].shortName} duel room`, {
        subject: chosen,
      });
      await load(true);
    });
  };

  const handleInvite = () => {
    if (!activeRoom) return;
    const username = inviteName.trim();
    if (!username) return;
    void run('invite', async () => {
      await inviteToDuel(activeRoom.id, username);
      setInviteName('');
      setNotice(`Invite sent to @${username.toLowerCase()}.`);
      void trackEvent('duel_invite_sent', `Invited @${username.toLowerCase()} to a duel`, {
        roomId: activeRoom.id,
      });
      await load(true);
    });
  };

  const handleRespond = (inviteId: string, accept: boolean) => {
    void run(`invite-${inviteId}`, async () => {
      await respondToDuelInvite(inviteId, accept);
      if (accept) setDismissedRoomId(null);
      await load(true);
    });
  };

  const handleLeave = () => {
    if (!activeRoom) return;
    void run('leave', async () => {
      await leaveDuelRoom(activeRoom.id);
      await load(true);
    });
  };

  const handleSaveRules = () => {
    if (!activeRoom) return;
    void run('rules', async () => {
      await updateDuelRoomSettings(activeRoom.id, rulesFromDraft(roomRules));
      setNotice('Room rules saved.');
      await load(true);
    });
  };

  const handleStart = () => {
    if (!activeRoom) return;
    void run('start', async () => {
      const pool = BANK_BY_SUBJECT[activeRoom.subject] ?? [];
      if (pool.length < activeRoom.questionCount) {
        throw new Error(
          `${SUBJECTS[activeRoom.subject].shortName} has only ${pool.length} questions. Open a room with fewer questions.`,
        );
      }
      const picked = sampleQuestions(pool, activeRoom.questionCount).map((item) => ({
        id: item.id,
        answer: item.answer,
      }));
      await startDuelRoom(activeRoom.id, picked);
      setSeenIndex(null);
      setAnswerLocked(false);
      setLastAnswer(null);
      void trackEvent('duel_started', `Started a ${SUBJECTS[activeRoom.subject].shortName} duel`, {
        roomId: activeRoom.id,
      });
      await load(true);
    });
  };

  const handleAnswer = (optionIndex: number) => {
    if (!room || currentIndex === null || answerLocked || timeUp) return;
    setAnswerLocked(true);
    setBusy('answer');
    setError('');
    void submitDuelAnswer(room.id, currentIndex, optionIndex)
      .then((result) => {
        setLastAnswer({ correct: result.correct, points: result.points, selected: result.selected });
      })
      .catch((err) => {
        setAnswerLocked(false);
        setError(err instanceof Error ? err.message : 'Could not send your answer.');
      })
      .finally(() => {
        setBusy('');
        void load(true);
      });
  };

  const copyCode = () => {
    if (!activeRoom) return;
    void navigator.clipboard
      ?.writeText(activeRoom.code)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => undefined);
  };

  const sortedPlayers = useMemo(() => {
    if (!room) return [];
    return [...room.players].sort(
      (a, b) => b.score - a.score || b.correct - a.correct || a.placement - b.placement,
    );
  }, [room]);

  const isHost = room?.hostKey === me;
  const answeredCount = room?.players.filter((player) => (player.answeredCurrent ?? 0) > 0).length ?? 0;
  const myPlayer = room?.players.find((player) => player.usernameKey === me);

  const header = (
    <header className={pageHeader}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className={eyebrow}>
            <Swords size={14} /> Duel arena
          </span>
          <h1 className={pageTitle}>Quiz your friends. First to the podium wins.</h1>
          <p className={pageSub}>
            Open a room for up to 4 learners, invite them by username, and play live questions with a speed bonus. The
            room host sets the subject, question count, timer and points.
          </p>
        </div>
        <button type="button" className={btn('paper', 'sm')} onClick={() => void load()} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>
    </header>
  );

  if (loading && !data) {
    return (
      <div className={page}>
        {header}
        <section className={`${card} flex items-center gap-3 p-6`} role="status">
          <RefreshCw size={20} className="animate-spin text-link" />
          <span className="font-semibold text-ink-soft">Loading the duel lobby…</span>
        </section>
      </div>
    );
  }

  return (
    <div className={page}>
      {header}
      {error ? (
        <p className={`${formError} mb-4`} role="alert">
          {error}
        </p>
      ) : null}

      {/* PLAYING */}
      {activeRoom && activeRoom.status === 'playing' && currentIndex !== null ? (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className={`${card} overflow-hidden`} aria-label="Live duel question">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-line bg-primary-soft px-4 py-3 sm:px-5">
              <div className="flex flex-wrap items-center gap-2">
                <SubjectChip subject={activeRoom.subject} subtle />
                <span className={badge}>
                  Question {Math.min(currentIndex + 1, activeRoom.questionCount)}/{activeRoom.questionCount}
                </span>
                {question ? <span className={topicChip}>{question.topic}</span> : null}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1 font-display text-sm font-bold text-ink">
                <Clock size={15} /> {Math.ceil(remainingMs / 1000)}s
              </span>
            </div>
            <div className="px-4 pt-3 sm:px-5">
              <ProgressBar
                value={(remainingMs / (activeRoom.secondsPerQuestion * 1000)) * 100}
                color="var(--c-primary)"
              />
            </div>

            {currentIndex >= activeRoom.questionCount || !question ? (
              <div className="p-6 text-center">
                <strong className="font-display text-xl font-semibold text-ink">Duel complete!</strong>
                <p className="mt-1 text-sm font-semibold text-ink-soft">Adding up the final scores…</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4 p-4 sm:p-5">
                <h2 className="font-display text-[clamp(1.3rem,2.4vw,1.9rem)] font-semibold leading-snug text-ink">
                  {question.prompt}
                </h2>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {question.options.map((option, optionIndex) => {
                    const isSelected = lastAnswer?.selected === optionIndex;
                    const showCorrect = timeUp || answerLocked;
                    const isCorrectOption = optionIndex === question.answer;
                    let tone = OPTION_TONES[optionIndex];
                    if (showCorrect) {
                      if (isCorrectOption) tone = 'border-success bg-success-soft';
                      else if (isSelected) tone = 'border-danger bg-danger-soft';
                      else tone = 'border-line bg-surface-soft text-ink-soft';
                    } else if (isSelected) {
                      tone = 'border-primary bg-primary-soft';
                    }
                    return (
                      <button
                        key={optionIndex}
                        type="button"
                        className={`${optionBase} ${tone} ${answerLocked || timeUp ? 'cursor-default' : ''}`}
                        disabled={answerLocked || timeUp || busy === 'answer'}
                        onClick={() => handleAnswer(optionIndex)}
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-paper font-display text-sm font-bold text-ink">
                          {OPTION_LETTERS[optionIndex]}
                        </span>
                        <span className="min-w-0 flex-1">{option}</span>
                      </button>
                    );
                  })}
                </div>

                {lastAnswer ? (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 p-3 ${
                      lastAnswer.correct ? 'border-success bg-success-soft' : 'border-danger bg-danger-soft'
                    }`}
                  >
                    <span className="font-display text-base font-semibold text-ink">
                      {lastAnswer.correct ? 'Correct! Nice pace.' : 'Not quite.'}
                    </span>
                    <span className="font-display text-base font-bold text-ink">
                      {lastAnswer.points > 0 ? `+${fmtPoints(lastAnswer.points)} points` : '0 points'}
                    </span>
                  </div>
                ) : timeUp ? (
                  <div className="rounded-2xl border-2 border-line bg-surface-soft p-3 text-center text-sm font-extrabold text-ink-soft">
                    Time is up. Waiting for the next question…
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-ink-soft">
                  <span>
                    {answeredCount}/{activeRoom.players.length} players answered
                  </span>
                  <span>
                    {fmtPoints(activeRoom.basePoints)} base + up to {fmtPoints(activeRoom.speedBonus)} speed bonus
                  </span>
                </div>
              </div>
            )}
          </section>

          <aside className={`${card} p-4 sm:p-5`}>
            <div className="flex items-center gap-2">
              <Trophy size={18} className="text-warning" />
              <h2 className="font-display text-lg font-semibold text-ink">Live scores</h2>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              {sortedPlayers.map((player) => (
                <div
                  className={`flex items-center gap-2 rounded-2xl border-2 p-2 ${
                    player.usernameKey === me ? 'border-ink bg-primary-soft' : 'border-line bg-surface-soft'
                  }`}
                  key={player.usernameKey}
                >
                  <Avatar id={player.avatar} size={34} />
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate font-display text-sm font-semibold text-ink">
                      @{player.username}
                    </strong>
                    <span className="block text-[0.68rem] font-bold text-ink-soft">
                      {player.correct} correct
                    </span>
                  </div>
                  <strong className="font-display text-base font-bold text-ink">{fmtPoints(player.score)}</strong>
                </div>
              ))}
            </div>
            <p className="mt-3 text-center text-xs font-bold text-ink-soft">
              You have {fmtPoints(myPlayer?.score ?? 0)} points.
            </p>
          </aside>
        </div>
      ) : null}

      {/* FINISHED */}
      {finishedRoom ? (
        <div className="grid items-start gap-4 lg:grid-cols-[1.2fr_1fr]">
          <section className={`${card} relative overflow-hidden p-5 sm:p-6`}>
            {finishedRoom.players[0]?.usernameKey === me ? <Confetti count={26} /> : null}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className={miniKicker}>
                  <Medal size={14} /> Duel result
                </span>
                <h2 className={sectionTitle}>
                  {finishedRoom.subject ? SUBJECTS[finishedRoom.subject].name : 'Duel'} results
                </h2>
              </div>
              <span className={howTime}>Room {finishedRoom.code}</span>
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              {finishedRoom.players.map((player) => (
                <div
                  className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${
                    player.placement === 1
                      ? 'border-ink bg-yellow-soft shadow-hard-sm'
                      : player.usernameKey === me
                        ? 'border-ink bg-primary-soft'
                        : 'border-line bg-surface-soft'
                  }`}
                  key={player.usernameKey}
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-paper font-display text-base font-bold text-ink">
                    {player.placement === 1 ? <Crown size={20} /> : player.placement}
                  </span>
                  <Avatar id={player.avatar} size={42} />
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate font-display text-base font-semibold text-ink">
                      @{player.username} {player.usernameKey === me ? <span className="text-link">(you)</span> : null}
                    </strong>
                    <span className="block text-xs font-bold text-ink-soft">
                      {placementLabel(player.placement)} · {player.correct}/{finishedRoom.questionCount} correct
                    </span>
                  </div>
                  <strong className="font-display text-xl font-bold text-ink">{fmtPoints(player.score)}</strong>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                className={btn('primary')}
                onClick={() => setDismissedRoomId(finishedRoom.id)}
              >
                <ArrowLeft size={17} /> Back to lobby
              </button>
            </div>
          </section>

          <section className={`${card} p-5 sm:p-6`}>
            <div className={sectionHead}>
              <div>
                <span className={miniKicker}>
                  <Trophy size={14} /> Leaders
                </span>
                <h2 className={sectionTitle}>Leaderboard</h2>
              </div>
            </div>
            <Leaderboard rows={data?.leaderboard ?? []} me={me} />
          </section>
        </div>
      ) : null}

      {/* WAITING ROOM */}
      {activeRoom && activeRoom.status === 'waiting' ? (
        <div className="grid items-start gap-4 lg:grid-cols-[1.15fr_1fr]">
          <section className={`${card} p-5 sm:p-6`}>
            <div className={sectionHead}>
              <div>
                <span className={miniKicker}>
                  <Users size={14} /> Waiting room
                </span>
                <h2 className={sectionTitle}>
                  {SUBJECTS[activeRoom.subject].name} duel
                </h2>
              </div>
              <button type="button" className={btn('paper', 'sm')} onClick={copyCode}>
                <Copy size={15} /> {copied ? 'Copied!' : `Code ${activeRoom.code}`}
              </button>
            </div>

            {isHost ? (
              <div className="mt-4 rounded-2xl border-2 border-line bg-surface-soft p-3.5">
                <h3 className="font-display text-base font-semibold text-ink">Room rules</h3>
                <p className="mt-0.5 text-xs font-bold text-ink-soft">
                  You are the host. Set the questions, timer and points before you start.
                </p>
                <div className="mt-3">
                  <RuleFields draft={roomRules} onChange={setRoomRules} disabled={busy === 'rules'} />
                </div>
                <button
                  type="button"
                  className={`${btn('primary', 'sm')} mt-3`}
                  disabled={busy === 'rules' || busy === 'start'}
                  onClick={handleSaveRules}
                >
                  {busy === 'rules' ? 'Saving…' : 'Save rules'}
                </button>
                {notice ? <p className="mt-2 text-sm font-extrabold text-success">{notice}</p> : null}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { label: 'Questions', value: activeRoom.questionCount },
                  { label: 'Seconds each', value: activeRoom.secondsPerQuestion },
                  { label: 'Base points', value: fmtPoints(activeRoom.basePoints) },
                  { label: 'Speed bonus', value: fmtPoints(activeRoom.speedBonus) },
                ].map((item) => (
                  <div className="rounded-2xl border-2 border-line bg-surface-soft px-2.5 py-2 text-center" key={item.label}>
                    <strong className="block font-display text-lg font-bold leading-none text-ink">{item.value}</strong>
                    <span className="mt-1 block text-[0.68rem] font-extrabold text-ink-soft">{item.label}</span>
                  </div>
                ))}
              </div>
            )}

            <h3 className="mt-5 font-display text-base font-semibold text-ink">
              Players ({activeRoom.players.length}/4)
            </h3>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {activeRoom.players.map((player) => (
                <div
                  className="flex items-center gap-2.5 rounded-2xl border-2 border-line bg-surface-soft p-2.5"
                  key={player.usernameKey}
                >
                  <Avatar id={player.avatar} size={40} />
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate font-display text-sm font-semibold text-ink">
                      @{player.username} {player.usernameKey === me ? <span className="text-link">(you)</span> : null}
                    </strong>
                    <span className="text-[0.7rem] font-extrabold text-ink-soft">
                      {player.isHost ? 'Host' : 'Player'}
                    </span>
                  </div>
                  {player.isHost ? <Crown size={18} className="text-warning" /> : null}
                </div>
              ))}
              {Array.from({ length: Math.max(0, 4 - activeRoom.players.length) }).map((_, index) => (
                <div
                  className="flex items-center gap-2.5 rounded-2xl border-2 border-dashed border-line bg-paper p-2.5 text-ink-faint"
                  key={`slot-${index}`}
                >
                  <span className="inline-flex size-10 items-center justify-center rounded-full border-2 border-dashed border-line">
                    <UserPlus size={17} />
                  </span>
                  <span className="text-xs font-extrabold">Open slot</span>
                </div>
              ))}
            </div>

            {isHost ? (
              <>
                <div className="mt-5">
                  <label className={field}>
                    <span className={fieldLabel}>
                      <Send size={15} /> Invite a learner
                    </span>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        className={input}
                        value={inviteName}
                        onChange={(event) => setInviteName(event.target.value)}
                        placeholder="Username, e.g. lolololo"
                        maxLength={18}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') handleInvite();
                        }}
                      />
                      <button
                        type="button"
                        className={btn('primary')}
                        disabled={busy === 'invite' || !inviteName.trim() || activeRoom.players.length >= 4}
                        onClick={handleInvite}
                      >
                        <UserPlus size={17} /> {busy === 'invite' ? 'Sending…' : 'Send invite'}
                      </button>
                    </div>
                  </label>
                  {activeRoom.players.length >= 4 ? (
                    <p className="mt-1.5 text-xs font-bold text-ink-soft">This room has 4 players. It is full.</p>
                  ) : null}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    className={btn('lime')}
                    disabled={busy === 'start' || activeRoom.players.length < 2}
                    onClick={handleStart}
                  >
                    <Play size={17} /> {busy === 'start' ? 'Starting…' : 'Start duel'}
                  </button>
                  <button type="button" className={btn('paper')} disabled={busy === 'leave'} onClick={handleLeave}>
                    <DoorOpen size={17} /> Leave room
                  </button>
                  {activeRoom.players.length < 2 ? (
                    <span className="text-xs font-extrabold text-ink-soft">Invite at least one more learner to start.</span>
                  ) : null}
                </div>
              </>
            ) : (
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-line bg-surface-soft px-3 py-1.5 text-xs font-extrabold text-ink-soft">
                  <Clock size={14} /> Waiting for @{activeRoom.hostUsername} to start
                </span>
                <button type="button" className={btn('paper', 'sm')} disabled={busy === 'leave'} onClick={handleLeave}>
                  <DoorOpen size={15} /> Leave room
                </button>
              </div>
            )}

            {activeRoom.invites.length > 0 ? (
              <div className="mt-5">
                <h3 className="font-display text-base font-semibold text-ink">Room invites</h3>
                <div className="mt-2 flex flex-col gap-2">
                  {activeRoom.invites.map((invite) => (
                    <div
                      className="flex items-center gap-2 rounded-2xl border-2 border-line bg-surface-soft p-2.5"
                      key={invite.id}
                    >
                      <Avatar id={invite.toAvatar} size={30} />
                      <span className="min-w-0 flex-1 truncate text-sm font-extrabold text-ink">
                        @{invite.toUsername}
                      </span>
                      <span
                        className={`${badge} ${
                          invite.status === 'accepted'
                            ? 'bg-success-soft'
                            : invite.status === 'pending'
                              ? 'bg-yellow-soft'
                              : 'bg-surface-muted'
                        }`}
                      >
                        {invite.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section className={`${card} p-5 sm:p-6`}>
            <div className={sectionHead}>
              <div>
                <span className={miniKicker}>
                  <Trophy size={14} /> Leaders
                </span>
                <h2 className={sectionTitle}>Leaderboard</h2>
              </div>
            </div>
            <Leaderboard rows={data?.leaderboard ?? []} me={me} />
          </section>
        </div>
      ) : null}

      {/* LOBBY */}
      {!activeRoom && !finishedRoom ? (
        <div className="grid items-start gap-4 lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col gap-4">
            {data?.invites.length ? (
              <section className={`${card} p-5 sm:p-6`}>
                <div className={sectionHead}>
                  <div>
                    <span className={miniKicker}>
                      <Send size={14} /> Your invites
                    </span>
                    <h2 className={sectionTitle}>Duel invites for you</h2>
                  </div>
                </div>
                <div className="flex flex-col gap-2.5">
                  {data.invites.map((invite) => (
                    <InviteCard
                      key={invite.id}
                      invite={invite}
                      busy={busy === `invite-${invite.id}`}
                      onRespond={handleRespond}
                    />
                  ))}
                </div>
              </section>
            ) : null}

            <section className={`${card} p-5 sm:p-6`}>
              <div className={sectionHead}>
                <div>
                  <span className={miniKicker}>
                    <Plus size={14} /> New room
                  </span>
                  <h2 className={sectionTitle}>Create a duel room</h2>
                </div>
              </div>
              {duelSubjects.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-line bg-surface-soft p-5 text-center text-sm font-bold text-ink-soft">
                  No subjects are ready for duels right now.
                </div>
              ) : (
                <>
                  <div className={field}>
                    <span className={fieldLabel}>Pick one of your 4 profile subjects</span>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {duelSubjects.map(({ id }) => {
                        const meta = SUBJECTS[id];
                        const active = subjectChoice === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-left font-display text-sm font-semibold transition-colors ${
                              active
                                ? 'border-ink bg-primary-soft text-ink shadow-hard-sm'
                                : 'border-line bg-paper text-ink-soft hover:border-ink hover:text-ink'
                            }`}
                            onClick={() => setSubjectChoice(id)}
                          >
                            <span
                              className="size-3 shrink-0 rounded-full border border-ink"
                              style={{ background: meta.color }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{meta.shortName}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-4">
                    <span className={fieldLabel}>Question rules</span>
                    <p className="mt-0.5 text-xs font-bold text-ink-soft">
                      You control these rules as the room host. You can change them in the waiting room.
                    </p>
                    <div className="mt-3">
                      <RuleFields draft={createRules} onChange={setCreateRules} disabled={busy === 'create'} />
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`${btn('primary')} mt-4`}
                    disabled={!subjectChoice || busy === 'create'}
                    onClick={handleCreate}
                  >
                    <Swords size={17} /> {busy === 'create' ? 'Opening room…' : 'Create room'}
                  </button>
                  {notice ? <p className="mt-2 text-sm font-extrabold text-success">{notice}</p> : null}
                </>
              )}
            </section>

            <section className={`${card} p-5 sm:p-6`}>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { icon: Plus, label: 'Open a room', text: 'You become the host.' },
                  { icon: UserPlus, label: 'Invite up to 3', text: 'Rooms hold 4 players max.' },
                  { icon: Swords, label: 'Play live', text: 'Answer fast for bonus points.' },
                ].map((step) => (
                  <div className="rounded-2xl border-2 border-line bg-surface-soft p-3" key={step.label}>
                    <step.icon size={20} className="mx-auto text-link" />
                    <strong className="mt-1.5 block font-display text-sm font-semibold text-ink">{step.label}</strong>
                    <span className="mt-0.5 block text-[0.7rem] font-bold leading-snug text-ink-soft">{step.text}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className={`${card} p-5 sm:p-6`}>
            <div className={sectionHead}>
              <div>
                <span className={miniKicker}>
                  <Trophy size={14} /> Hall of fame
                </span>
                <h2 className={sectionTitle}>Duel leaderboard</h2>
              </div>
              <span className={howTime}>Top {Math.min(25, data?.leaderboard.length ?? 0)}</span>
            </div>
            <Leaderboard rows={data?.leaderboard ?? []} me={me} />
            <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-ink-soft">
              <Trash2 size={13} /> Wins are decided by total score, then correct answers.
            </p>
          </section>
        </div>
      ) : null}
    </div>
  );
}
