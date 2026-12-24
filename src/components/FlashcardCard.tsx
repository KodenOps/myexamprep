import { useEffect, useRef, useState } from 'react';
import { flashcardSeconds, type Question } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { QuestionImage } from './QuestionImage';
import { Avatar } from './ui';
import {
  chip,
  optionBase,
  optionCorrect,
  optionDimmed,
  optionLetter,
  optionWrong,
  topicChip,
} from '../lib/ui';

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
  const [locked, setLocked] = useState(false);
  const [remaining, setRemaining] = useState(1);
  const resolvedRef = useRef(false);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  useEffect(() => {
    resolvedRef.current = false;
    setSelected(null);
    setLocked(false);
    setRemaining(1);
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      if (resolvedRef.current) return;
      const fraction = Math.max(0, 1 - (Date.now() - startedAt) / (totalSeconds * 1000));
      setRemaining(fraction);
      if (fraction <= 0) {
        resolvedRef.current = true;
        setLocked(true);
        onResultRef.current('timeout');
      }
    }, 50);
    return () => window.clearInterval(timer);
  }, [question.id, totalSeconds]);

  const resolved = locked;

  const choose = (optionIndex: number) => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    if (optionIndex === question.answer) {
      onResultRef.current('correct');
      return;
    }
    setSelected(optionIndex);
    setLocked(true);
    onResultRef.current('wrong');
  };

  return (
    <div className="overflow-hidden rounded-[26px] border-2 border-ink bg-paper shadow-hard-lg">
      <div className="h-3 w-full border-b-2 border-ink bg-surface-muted" aria-hidden="true">
        <span
          className="block h-full transition-[width] duration-75"
          style={{ width: `${Math.max(0, remaining) * 100}%`, background: meta.color }}
        />
      </div>
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className={chip}>
            <Avatar id={meta.mascot} size={24} />
            {meta.shortName}
          </span>
          <span className={topicChip}>{question.topic}</span>
        </div>

        <h2 className="mt-4 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">{question.prompt}</h2>
        <QuestionImage question={question} />

        <div className="mt-4 flex flex-col gap-2.5" role="group" aria-label="Flashcard options">
          {question.options.map((option, optionIndex) => {
            let stateClass = '';
            if (resolved) {
              if (optionIndex === question.answer) stateClass = optionCorrect;
              else if (optionIndex === selected) stateClass = optionWrong;
              else stateClass = optionDimmed;
            }
            return (
              <button
                key={optionIndex}
                type="button"
                className={`${optionBase} ${stateClass}`}
                onClick={() => choose(optionIndex)}
                disabled={resolved}
                aria-pressed={selected === optionIndex}
              >
                <span className={optionLetter}>{String.fromCharCode(65 + optionIndex)}</span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>

        {!resolved ? (
          <p className="mt-3 text-center text-sm font-bold text-ink-soft">Pick an answer before the bar runs out.</p>
        ) : null}
      </div>
    </div>
  );
}
