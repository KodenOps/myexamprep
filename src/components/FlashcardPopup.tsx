import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUp, Layers } from 'lucide-react';
import { FlashcardCard } from './FlashcardCard';
import { Modal, ModalHead } from './ui';
import { pickFlashcardQuestion, type Question } from '../data/questions';
import { useApp } from '../store/AppStore';

const FIRST_POPUP_DELAY = 120_000;
const POPUP_INTERVAL = 240_000;

export function FlashcardPopup() {
  const { state, recordFlashcardAnswer } = useApp();
  const profile = state.profile;
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [round, setRound] = useState(0);
  const [question, setQuestion] = useState<Question | null>(null);
  const questionRef = useRef<Question | null>(null);

  const openCard = useCallback(() => {
    if (!profile) return;
    const next = pickFlashcardQuestion(profile.subjects, questionRef.current?.id);
    questionRef.current = next;
    setQuestion(next);
    setAnswered(false);
    setRound((value) => value + 1);
    setOpen(true);
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    const first = window.setTimeout(() => {
      if (location.pathname === '/flashcards' || location.pathname.startsWith('/exam')) return;
      if (document.querySelector('.modal-backdrop')) return;
      openCard();
    }, FIRST_POPUP_DELAY);
    const timer = window.setInterval(() => {
      if (location.pathname === '/flashcards' || location.pathname.startsWith('/exam')) return;
      if (document.querySelector('.modal-backdrop')) return;
      openCard();
    }, POPUP_INTERVAL);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [location.pathname, openCard, profile]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  if (!profile || !question) return null;

  const handleResult = () => {
    setAnswered(true);
    recordFlashcardAnswer({});
  };

  const close = () => setOpen(false);

  return (
    <Modal open={open} onClose={close} size="md" label="Quick flashcard">
      <ModalHead
        title="Quick flashcard"
        subtitle="A quick question to keep your memory sharp."
        onClose={close}
        leading={
          <span className="flashcard-pop-badge">
            <Layers size={18} />
          </span>
        }
      />
      <div className="modal-body flashcard-popup-body">
        <FlashcardCard key={`${question.id}-${round}`} question={question} onResult={handleResult} />
      </div>
      <div className="modal-foot">
        <span className="foot-hint">{answered ? 'Answered. Keep the streak of thinking going.' : 'Pick one answer before the bar runs out.'}</span>
        {answered ? (
          <button type="button" className="btn btn-primary" onClick={openCard}>
            Another card <ArrowUp size={16} />
          </button>
        ) : null}
        <button type="button" className="btn btn-paper" onClick={close}>
          Close
        </button>
      </div>
    </Modal>
  );
}
