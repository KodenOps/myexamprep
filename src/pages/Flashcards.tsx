import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Layers, Play, RotateCcw, ShieldAlert, Target, Trophy, X } from 'lucide-react';
import { FlashcardCard, type FlashcardResult } from '../components/FlashcardCard';
import { Avatar, Modal, ModalHead, lockBodyScroll, unlockBodyScroll } from '../components/ui';
import { pickFlashcardQuestion, subjectQuestionCount, type Question } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { formatClock } from '../lib/date';
import { playGameOverSound } from '../lib/sound';
import { btn, card, iconBtn, miniKicker, modalBody, modalFoot, topicChip } from '../lib/ui';
import { useApp } from '../store/AppStore';
import type { SubjectId } from '../types';

interface Pool {
  key: string;
  ids: SubjectId[];
  label: string;
}

interface GameOver {
  score: number;
  answered: number;
  durationSeconds: number;
}

function gameOverTips(score: number, answered: number, durationSeconds: number): string[] {
  const tips: string[] = [];
  const average = answered > 0 ? Math.round(durationSeconds / answered) : 0;
  if (answered === 0) {
    tips.push('Start with the subject you know best. A quick first answer helps your rhythm.');
  } else if (average > 15) {
    tips.push(
      `You used about ${average} seconds for each card. Read the question once, then pick your best answer in 10 seconds or less.`,
    );
  } else {
    tips.push(`Your pace was about ${average} seconds for each card. Keep that speed and read each option once.`);
  }
  tips.push('Find the key word in the question first. It often removes two wrong options at once.');
  tips.push('Do not stay on one hard card. Move on and save your time for cards you know well.');
  if (score < answered) {
    tips.push('Play the subject again. The ideas you missed will come back in new cards.');
  }
  return tips.slice(0, 3);
}

export function Flashcards() {
  const { state, recordFlashcardSession } = useApp();
  const profile = state.profile!;
  const navigate = useNavigate();

  const [pool, setPool] = useState<Pool | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [gameOver, setGameOver] = useState<GameOver | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const poolRef = useRef<Pool | null>(null);
  const scoreRef = useRef(0);
  const answeredRef = useRef(0);
  const startedAtRef = useRef(0);
  const recordedRef = useRef(false);
  const savingRef = useRef(false);
  const savePromiseRef = useRef<Promise<boolean> | null>(null);
  const roundTokenRef = useRef(0);

  useEffect(() => {
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, []);

  const startPool = useCallback((next: Pool) => {
    poolRef.current = next;
    scoreRef.current = 0;
    answeredRef.current = 0;
    startedAtRef.current = Date.now();
    recordedRef.current = false;
    roundTokenRef.current += 1;
    savingRef.current = false;
    savePromiseRef.current = null;
    setSaving(false);
    setPool(next);
    setScore(0);
    setAnswered(0);
    setGameOver(null);
    setSaveError('');
    setQuestion(pickFlashcardQuestion(next.ids));
    setRound((value) => value + 1);
  }, []);

  const nextCard = useCallback(() => {
    const currentPool = poolRef.current;
    if (!currentPool) return;
    setQuestion((previous) => pickFlashcardQuestion(currentPool.ids, previous?.id));
    setRound((value) => value + 1);
  }, []);

  const persistResult = useCallback(
    (result: GameOver, currentPool: Pool): Promise<boolean> => {
      const token = roundTokenRef.current;
      recordedRef.current = true;
      savingRef.current = true;
      setSaving(true);
      setSaveError('');
      let promise: Promise<boolean>;
      promise = recordFlashcardSession({
        subjects: currentPool.ids,
        label: currentPool.label,
        score: result.score,
        answered: result.answered,
        durationSeconds: result.durationSeconds,
      })
        .then(() => true)
        .catch((error) => {
          if (roundTokenRef.current === token) {
            recordedRef.current = false;
            setSaveError(error instanceof Error ? error.message : 'Could not save this round. Try again.');
          }
          return false;
        })
        .finally(() => {
          if (savePromiseRef.current === promise) {
            savePromiseRef.current = null;
            savingRef.current = false;
            setSaving(false);
          }
        });
      savePromiseRef.current = promise;
      return promise;
    },
    [recordFlashcardSession],
  );

  const saveSession = useCallback(async (): Promise<boolean> => {
    const currentPool = poolRef.current;
    if (!currentPool || recordedRef.current || answeredRef.current === 0) return true;
    const result: GameOver = {
      score: scoreRef.current,
      answered: answeredRef.current,
      durationSeconds: Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)),
    };
    return persistResult(result, currentPool);
  }, [persistResult]);

  const finishRound = useCallback(() => {
    const currentPool = poolRef.current;
    if (!currentPool || recordedRef.current) return;
    const result: GameOver = {
      score: scoreRef.current,
      answered: answeredRef.current,
      durationSeconds: Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)),
    };
    // Open the popup and start the local sound at once. Save to the database in the background.
    playGameOverSound();
    setGameOver(result);
    void persistResult(result, currentPool);
  }, [persistResult]);

  const retrySave = useCallback(() => {
    const currentPool = poolRef.current;
    if (!currentPool || !gameOver || recordedRef.current || savingRef.current) return;
    void persistResult(gameOver, currentPool);
  }, [gameOver, persistResult]);

  const handleResult = useCallback(
    (result: FlashcardResult) => {
      if (result === 'correct') {
        answeredRef.current += 1;
        scoreRef.current += 1;
        setAnswered(answeredRef.current);
        setScore(scoreRef.current);
        nextCard();
        return;
      }
      if (result === 'wrong') {
        answeredRef.current += 1;
        setAnswered(answeredRef.current);
      }
      finishRound();
    },
    [finishRound, nextCard],
  );

  const closePage = useCallback(async () => {
    const pending = savePromiseRef.current;
    if (pending) {
      const saved = await pending;
      if (!saved) return;
    }
    if (poolRef.current && !recordedRef.current && answeredRef.current > 0) {
      const saved = await saveSession();
      if (!saved) return;
    }
    navigate('/');
  }, [navigate, saveSession]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') void closePage();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closePage]);

  const pools: Pool[] = [
    {
      key: 'mixed',
      ids: [...profile.subjects],
      label: 'Mixed subjects',
    },
    ...profile.subjects.map((id) => ({
      key: id,
      ids: [id],
      label: SUBJECTS[id].name,
    })),
  ];

  const bestScore = Math.max(state.flashcards.highScore, score);
  const meta = question ? SUBJECTS[question.subject] : null;

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-canvas px-4 pt-4 pb-8 sm:px-6">
      <header className="mx-auto flex max-w-3xl flex-wrap items-center gap-2.5">
        <button type="button" className={iconBtn} onClick={() => void closePage()} aria-label="Close flashcards">
          <X size={20} />
        </button>
        <div className="inline-flex items-center gap-1.5 font-display text-lg font-semibold text-ink">
          <Layers size={18} /> Flashcards
        </div>
        {pool ? (
          <div className="ml-auto flex flex-wrap items-center gap-1.5" aria-label="Flashcard session">
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-xs font-bold text-ink-soft">
              <strong className="text-ink">{score}</strong> score
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-xs font-bold text-ink-soft">
              <strong className="text-ink">{answered}</strong> answered
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-xs font-bold text-ink-soft">
              <Trophy size={14} /> <strong className="text-ink">{bestScore}</strong> best
            </span>
          </div>
        ) : (
          <div className="ml-auto flex flex-wrap items-center gap-1.5" aria-label="Flashcard records">
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-xs font-bold text-ink-soft">
              <strong className="text-ink">{state.flashcards.answered}</strong> answered
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-xs font-bold text-ink-soft">
              <Trophy size={14} /> <strong className="text-ink">{state.flashcards.highScore}</strong> best
            </span>
          </div>
        )}
      </header>

      {!pool ? (
        <div className="mx-auto mt-6 max-w-3xl">
          <div className="text-center">
            <span className={miniKicker}>
              <Target size={15} /> Pick a pool
            </span>
            <h2 className="mt-1 font-display text-[clamp(1.7rem,3.5vw,2.4rem)] font-bold leading-tight text-ink">
              What do you want to practice?
            </h2>
            <p className="mx-auto mt-2 max-w-[560px] text-base font-semibold leading-normal text-ink-soft">
              Pick one subject, or mix all four subjects. Maths cards give 40 seconds. Other cards give 20 seconds.
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {pools.map((item) => {
              const single = item.ids.length === 1 ? SUBJECTS[item.ids[0]] : null;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`${card} flex w-full items-center gap-3 p-4 text-left transition-[transform,box-shadow] duration-150 hover:-translate-y-1 ${
                    single ? 'bg-paper' : 'bg-purple-soft'
                  }`}
                  onClick={() => startPool(item)}
                >
                  <span className="shrink-0">
                    {single ? (
                      <Avatar id={single.mascot} size={46} />
                    ) : (
                      <span className="inline-flex size-12 items-center justify-center rounded-2xl border-2 border-ink bg-paper text-ink">
                        <Layers size={26} />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block font-display text-lg font-semibold text-ink">{item.label}</strong>
                    <small className="mt-0.5 block text-xs font-bold leading-snug text-ink-soft">
                      {single
                        ? `${single.topics.length} topics · ${subjectQuestionCount(single.id)} questions`
                        : `All ${profile.subjects.length} subjects · ${profile.subjects.reduce((sum, id) => sum + subjectQuestionCount(id), 0)} questions`}
                    </small>
                  </span>
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-lime text-on-accent">
                    <Play size={16} fill="currentColor" />
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mx-auto mt-4 max-w-[620px] text-center text-sm font-semibold leading-normal text-ink-soft">
            Answer a card correctly and the next card comes at once. If time runs out or you miss a card, the round ends
            with your score and time tips.
          </p>
        </div>
      ) : question && meta ? (
        <div className="mx-auto mt-5 max-w-2xl">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className={topicChip}>{pool.label}</span>
            <span className="text-xs font-bold text-ink-soft">A correct answer moves to the next card at once.</span>
          </div>
          <FlashcardCard key={`${question.id}-${round}`} question={question} onResult={handleResult} />
          {saving ? (
            <p className="mt-2.5 text-center text-sm font-bold text-ink-soft" role="status">
              Saving your round…
            </p>
          ) : null}
          {!gameOver && saveError ? (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-danger bg-danger-soft p-3 text-sm font-bold text-danger" role="alert">
              <span>{saveError}</span>
              <button type="button" className={btn('primary', 'sm')} onClick={() => void closePage()} disabled={saving}>
                Try again
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 text-center text-xs font-bold text-ink-soft">
        {pool ? `${pool.label} · correct answers move you on` : 'Endless flashcards'}
      </div>

      <Modal
        open={gameOver !== null}
        onClose={() => void closePage()}
        size="md"
        label="Flashcard game over"
      >
        {gameOver ? (
          <>
            <ModalHead
              title="Game over"
              subtitle="Here is how this round went."
              onClose={() => void closePage()}
              leading={
                <span className="inline-flex size-11 items-center justify-center rounded-2xl border-2 border-ink bg-yellow text-on-accent">
                  <ShieldAlert size={22} />
                </span>
              }
            />
            <div className={modalBody}>
              <div className="rounded-2xl border-2 border-ink bg-surface-soft p-4 text-center">
                <span className="text-xs font-extrabold uppercase tracking-wide text-ink-soft">Your score</span>
                <strong className="mt-1 block font-display text-5xl font-bold leading-none text-ink">{gameOver.score}</strong>
                <small className="mt-1 block text-sm font-bold text-ink-soft">
                  {gameOver.score === 1 ? 'correct card' : 'correct cards'}
                </small>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-2xl border-2 border-line bg-surface-soft p-3 text-center">
                  <Target size={17} className="mx-auto text-ink-soft" />
                  <span className="mt-1 block text-xs font-bold text-ink-soft">Questions answered</span>
                  <strong className="block font-display text-lg font-bold text-ink">{gameOver.answered}</strong>
                </div>
                <div className="rounded-2xl border-2 border-line bg-surface-soft p-3 text-center">
                  <Clock size={17} className="mx-auto text-ink-soft" />
                  <span className="mt-1 block text-xs font-bold text-ink-soft">Time played</span>
                  <strong className="block font-display text-lg font-bold text-ink">{formatClock(gameOver.durationSeconds)}</strong>
                </div>
                <div className="rounded-2xl border-2 border-line bg-surface-soft p-3 text-center">
                  <Trophy size={17} className="mx-auto text-ink-soft" />
                  <span className="mt-1 block text-xs font-bold text-ink-soft">Best score</span>
                  <strong className="block font-display text-lg font-bold text-ink">
                    {Math.max(state.flashcards.highScore, gameOver.score)}
                  </strong>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-line bg-surface-soft p-3.5">
                <strong className="font-display text-base font-semibold text-ink">Time management tips</strong>
                <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-4 text-sm font-semibold leading-snug text-ink-soft">
                  {gameOverTips(gameOver.score, gameOver.answered, gameOver.durationSeconds).map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              </div>

              {saveError ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-danger bg-danger-soft p-3 text-sm font-bold text-danger" role="alert">
                  <span>{saveError}</span>
                  <button type="button" className={btn('primary', 'sm')} onClick={retrySave} disabled={saving}>
                    Try again
                  </button>
                </div>
              ) : null}
            </div>
            <div className={modalFoot}>
              <button
                type="button"
                className={btn('primary')}
                onClick={() => poolRef.current && startPool(poolRef.current)}
                disabled={saving}
              >
                <RotateCcw size={16} /> Play again
              </button>
              <button type="button" className={btn('paper')} onClick={() => void closePage()}>
                Go home
              </button>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
