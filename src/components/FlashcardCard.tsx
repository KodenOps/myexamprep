import { useEffect, useRef, useState } from 'react';
import { flashcardSeconds, type Question } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { Avatar } from './ui';

export function FlashcardCard({ question, onResult }: { question: Question; onResult: (correct: boolean) => void }) {
  const meta = SUBJECTS[question.subject];
  const totalSeconds = flashcardSeconds(question.subject);
  const [selected, setSelected] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [remaining, setRemaining] = useState(1);
  const resolvedRef = useRef(false);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  useEffect(() => {
    resolvedRef.current = false;
    setSelected(null);
    setTimedOut(false);
    setRemaining(1);
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const fraction = Math.max(0, 1 - (Date.now() - startedAt) / (totalSeconds * 1000));
      setRemaining(fraction);
      if (fraction <= 0 && !resolvedRef.current) {
        resolvedRef.current = true;
        setTimedOut(true);
        onResultRef.current(false);
      }
    }, 50);
    return () => window.clearInterval(timer);
  }, [question.id, totalSeconds]);

  const resolved = selected !== null || timedOut;
  const isCorrect = selected !== null && selected === question.answer;

  const choose = (optionIndex: number) => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    setSelected(optionIndex);
    onResultRef.current(optionIndex === question.answer);
  };

  return (
    <div className="flashcard-card">
      <div className="flashcard-timer" aria-hidden="true">
        <span style={{ width: `${Math.max(0, remaining) * 100}%`, background: meta.color }} />
      </div>
      <div className="flashcard-body">
        <div className="flashcard-top">
          <span className="flashcard-chip" style={{ background: meta.soft, color: meta.deep, borderColor: meta.deep }}>
            <Avatar id={meta.mascot} size={24} />
            {meta.shortName}
          </span>
          <span className="topic-chip">{question.topic}</span>
        </div>

        <h2 className="flashcard-question">{question.prompt}</h2>

        <div className="flashcard-options" role="group" aria-label="Flashcard options">
          {question.options.map((option, optionIndex) => {
            let className = 'flashcard-option';
            if (resolved) {
              if (optionIndex === question.answer) className += ' correct';
              else if (optionIndex === selected) className += ' wrong';
              else className += ' dimmed';
            }
            return (
              <button
                key={optionIndex}
                type="button"
                className={className}
                onClick={() => choose(optionIndex)}
                disabled={resolved}
                aria-pressed={selected === optionIndex}
              >
                <span className="option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                <span className="option-text">{option}</span>
              </button>
            );
          })}
        </div>

        {resolved ? (
          <div className={`flashcard-feedback ${isCorrect ? 'good' : 'bad'}`} role="status">
            <strong>{timedOut ? "Time's up!" : isCorrect ? 'Correct!' : 'Not quite.'}</strong>
            <p>{question.explanation}</p>
          </div>
        ) : (
          <p className="flashcard-hint">Pick an answer before the bar runs out.</p>
        )}
      </div>
    </div>
  );
}
