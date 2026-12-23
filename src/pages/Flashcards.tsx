import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Layers, Play, RotateCcw, ShieldAlert, Target, Trophy, X } from 'lucide-react';
import { FlashcardCard, type FlashcardResult } from '../components/FlashcardCard';
import { Avatar, Modal, ModalHead, lockBodyScroll, unlockBodyScroll } from '../components/ui';
import { pickFlashcardQuestion, subjectQuestionCount, type Question } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { formatClock } from '../lib/date';
import { playGameOverSound } from '../lib/sound';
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

  const saveSession = useCallback(async (): Promise<GameOver | null> => {
    const currentPool = poolRef.current;
    if (!currentPool || recordedRef.current) return null;
    recordedRef.current = true;
    setSaving(true);
    setSaveError('');
    const result: GameOver = {
      score: scoreRef.current,
      answered: answeredRef.current,
      durationSeconds: Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)),
    };
    try {
      await recordFlashcardSession({
        subjects: currentPool.ids,
        label: currentPool.label,
        score: result.score,
        answered: result.answered,
        durationSeconds: result.durationSeconds,
      });
      return result;
    } catch (error) {
      recordedRef.current = false;
      setSaveError(error instanceof Error ? error.message : 'Could not save this round. Try again.');
      return null;
    } finally {
      setSaving(false);
    }
  }, [recordFlashcardSession]);

  const finishRound = useCallback(async () => {
    const ended = await saveSession();
    if (ended) {
      playGameOverSound();
      setGameOver(ended);
    }
  }, [saveSession]);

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
      void finishRound();
    },
    [finishRound, nextCard],
  );

  const closePage = useCallback(async () => {
    if (saving) return;
    if (poolRef.current && !recordedRef.current && answeredRef.current > 0) {
      const ended = await saveSession();
      if (!ended) return;
    }
    navigate('/');
  }, [navigate, saveSession, saving]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) void closePage();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closePage, saving]);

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
    <div className="flashcards-screen">
      <header className="flashcards-topbar">
        <button type="button" className="icon-btn flashcards-close" onClick={() => void closePage()} aria-label="Close flashcards" disabled={saving}>
          <X size={20} />
        </button>
        <div className="flashcards-title">
          <Layers size={18} /> Flashcards
        </div>
        {pool ? (
          <div className="flashcards-stats" aria-label="Flashcard session">
            <span className="flashcard-stat">
              <strong>{score}</strong> score
            </span>
            <span className="flashcard-stat">
              <strong>{answered}</strong> answered
            </span>
            <span className="flashcard-stat">
              <Trophy size={14} /> <strong>{bestScore}</strong> best
            </span>
          </div>
        ) : (
          <div className="flashcards-stats" aria-label="Flashcard records">
            <span className="flashcard-stat">
              <strong>{state.flashcards.answered}</strong> answered
            </span>
            <span className="flashcard-stat">
              <Trophy size={14} /> <strong>{state.flashcards.highScore}</strong> best
            </span>
          </div>
        )}
      </header>

      {!pool ? (
        <div className="flashcards-picker">
          <div className="flashcards-picker-head">
            <span className="mini-kicker">
              <Target size={15} /> Pick a pool
            </span>
            <h2>What do you want to practice?</h2>
            <p>Pick one subject, or mix all four subjects. Maths cards give 40 seconds. Other cards give 20 seconds.</p>
          </div>

          <div className="flashcards-pool-grid">
            {pools.map((item) => {
              const single = item.ids.length === 1 ? SUBJECTS[item.ids[0]] : null;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`flashcards-pool-card ${single ? '' : 'mixed'}`}
                  style={
                    single
                      ? { background: single.soft, borderColor: single.deep }
                      : { background: 'var(--purple-soft)', borderColor: 'var(--purple)' }
                  }
                  onClick={() => startPool(item)}
                >
                  <span className="flashcards-pool-icon">
                    {single ? <Avatar id={single.mascot} size={46} /> : <Layers size={26} />}
                  </span>
                  <span className="flashcards-pool-text">
                    <strong>{item.label}</strong>
                    <small>
                      {single
                        ? `${single.topics.length} topics · ${subjectQuestionCount(single.id)} questions`
                        : `All ${profile.subjects.length} subjects · ${profile.subjects.reduce((sum, id) => sum + subjectQuestionCount(id), 0)} questions`}
                    </small>
                  </span>
                  <span className="flashcards-pool-go">
                    <Play size={16} fill="currentColor" />
                  </span>
                </button>
              );
            })}
          </div>

          <p className="flashcards-picker-note">
            Answer a card correctly and the next card comes at once. If time runs out or you miss a card, the round ends
            with your score and time tips.
          </p>
        </div>
      ) : question && meta ? (
        <div className="flashcards-stage">
          <div className="flashcards-card-wrap">
            <div className="flashcards-pool-tag">
              <span className="topic-chip">{pool.label}</span>
              <span className="flashcards-pool-hint">A correct answer moves to the next card at once.</span>
            </div>
            <FlashcardCard key={`${question.id}-${round}`} question={question} onResult={handleResult} />
            {saving ? <p className="flashcards-save-note" role="status">Saving your round…</p> : null}
            {saveError ? (
              <div className="flashcards-save-error" role="alert">
                <span>{saveError}</span>
                <button type="button" className="btn btn-sm btn-primary" onClick={() => void finishRound()} disabled={saving}>
                  Try again
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="flashcards-endless-note">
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
                <span className="flashcard-over-badge">
                  <ShieldAlert size={22} />
                </span>
              }
            />
            <div className="modal-body flashcard-over-body">
              <div className="flashcard-over-score">
                <span>Your score</span>
                <strong>{gameOver.score}</strong>
                <small>{gameOver.score === 1 ? 'correct card' : 'correct cards'}</small>
              </div>

              <div className="flashcard-over-stats">
                <div>
                  <Target size={17} />
                  <span>Questions answered</span>
                  <strong>{gameOver.answered}</strong>
                </div>
                <div>
                  <Clock size={17} />
                  <span>Time played</span>
                  <strong>{formatClock(gameOver.durationSeconds)}</strong>
                </div>
                <div>
                  <Trophy size={17} />
                  <span>Best score</span>
                  <strong>{Math.max(state.flashcards.highScore, gameOver.score)}</strong>
                </div>
              </div>

              <div className="flashcard-tips">
                <strong>Time management tips</strong>
                <ul>
                  {gameOverTips(gameOver.score, gameOver.answered, gameOver.durationSeconds).map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="modal-foot flashcard-over-foot">
              <button type="button" className="btn btn-primary" onClick={() => poolRef.current && startPool(poolRef.current)}>
                <RotateCcw size={16} /> Play again
              </button>
              <button type="button" className="btn btn-paper" onClick={() => void closePage()}>
                Go home
              </button>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
