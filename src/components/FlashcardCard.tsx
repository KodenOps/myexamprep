import { useEffect, useRef, useState } from 'react';
import { flashcardSeconds, type Question } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { QuestionImage } from './QuestionImage';
import { Avatar } from './ui';

export type FlashcardResult = 'correct' | 'wrong' | 'timeout';

export function FlashcardCard({
  question,
  onResult,
}: {
  question: Question;
  onResult: (result: FlashcardResult) => void;
}) {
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
      if (resolvedRef.current) return;
      const fraction = Math.max(0, 1 - (Date.now() - startedAt) / (totalSeconds * 1000));
      setRemaining(fraction);
      if (fraction <= 0) {
        resolvedRef.current = true;
        setTimedOut(true);
        onResultRef.current('timeout');
      }
    }, 50);
    return () => window.clearInterval(timer);
  }, [question.id, totalSeconds]);

  const resolved = selected !== null || timedOut;

  const choose = (optionIndex: number) => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    if (optionIndex === question.answer) {
      onResultRef.current('correct');
      return;
    }
    setSelected(optionIndex);
    onResultRef.current('wrong');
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
        <QuestionImage question={question} />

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
          <div className="flashcard-feedback bad" role="status">
            <strong>{timedOut ? "Time's up!" : 'Not quite. Read the tip.'}</strong>
            <p>{question.explanation}</p>
          </div>
        ) : (
          <p className="flashcard-hint">Pick an answer before the bar runs out.</p>
        )}
      </div>
    </div>
  );
}
