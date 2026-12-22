import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUp, Layers, Trophy, X } from 'lucide-react';
import { FlashcardCard } from '../components/FlashcardCard';
import { lockBodyScroll, unlockBodyScroll } from '../components/ui';
import { pickFlashcardQuestion, type Question } from '../data/questions';
import { useApp } from '../store/AppStore';

export function Flashcards() {
  const { state, recordFlashcardAnswer } = useApp();
  const profile = state.profile!;
  const navigate = useNavigate();

  const [question, setQuestion] = useState<Question>(() => pickFlashcardQuestion(profile.subjects));
  const [round, setRound] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [sessionScore, setSessionScore] = useState(0);
  const sessionScoreRef = useRef(0);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, []);

  const handleResult = useCallback(
    (correct: boolean) => {
      setAnswered(true);
      const next = sessionScoreRef.current + (correct ? 1 : 0);
      sessionScoreRef.current = next;
      setSessionScore(next);
      recordFlashcardAnswer({ sessionScore: next });
    },
    [recordFlashcardAnswer],
  );

  const nextCard = useCallback(() => {
    setAnswered(false);
    setQuestion((previous) => pickFlashcardQuestion(profile.subjects, previous.id));
    setRound((value) => value + 1);
  }, [profile.subjects]);

  const goNext = useCallback(() => {
    if (answered) nextCard();
  }, [answered, nextCard]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') navigate('/');
      if (event.key === 'ArrowUp') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, navigate]);

  const onTouchStart = (event: TouchEvent) => {
    touchStartY.current = event.touches[0].clientY;
  };

  const onTouchEnd = (event: TouchEvent) => {
    if (touchStartY.current === null) return;
    const delta = event.changedTouches[0].clientY - touchStartY.current;
    touchStartY.current = null;
    if (delta < -55 && answered) nextCard();
  };

  return (
    <div className="flashcards-screen" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <header className="flashcards-topbar">
        <button type="button" className="icon-btn flashcards-close" onClick={() => navigate('/')} aria-label="Close flashcards">
          <X size={20} />
        </button>
        <div className="flashcards-title">
          <Layers size={18} /> Flashcards
        </div>
        <div className="flashcards-stats" aria-label="Flashcard records">
          <span className="flashcard-stat">
            <strong>{sessionScore}</strong> score
          </span>
          <span className="flashcard-stat">
            <strong>{state.flashcards.answered}</strong> answered
          </span>
          <span className="flashcard-stat">
            <Trophy size={14} /> <strong>{state.flashcards.highScore}</strong> best
          </span>
        </div>
      </header>

      <div className="flashcards-stage">
        <div className="flashcards-card-wrap">
          <FlashcardCard key={`${question.id}-${round}`} question={question} onResult={handleResult} />
          <div className="flashcards-actions">
            {answered ? (
              <button type="button" className="btn btn-primary btn-lg flashcards-next" onClick={nextCard}>
                Next card <ArrowUp size={18} />
              </button>
            ) : (
              <span className="flashcards-swipe-hint">Answer the card, then swipe up for the next one.</span>
            )}
          </div>
        </div>
      </div>

      <div className="flashcards-endless-note">Endless mode · swipe up for the next card</div>
    </div>
  );
}
