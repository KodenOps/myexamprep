import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronRight, RotateCcw, Target } from 'lucide-react';
import { pickTopicTest, TOPIC_TEST_LENGTH, type Question } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { playEweehSound } from '../lib/sound';
import { percent } from '../lib/stats';
import type { AnswerRecord, SubjectId } from '../types';
import { QuestionImage } from './QuestionImage';
import { Avatar, Confetti, Modal, ModalHead, ProgressBar } from './ui';
import {
  btn,
  footHint,
  formNote,
  modalBody,
  modalFoot,
  optionBase,
  optionCorrect,
  optionLetter,
  optionWrong,
  topicChip,
} from '../lib/ui';

interface TestSession {
  questions: Question[];
  index: number;
  selected: number | null;
  answers: AnswerRecord[];
  phase: 'playing' | 'result';
}

export function TopicTestModal({
  subject,
  topic,
  onClose,
}: {
  subject: SubjectId;
  topic: string | null;
  onClose: () => void;
}) {
  const [session, setSession] = useState<TestSession | null>(null);

  useEffect(() => {
    if (!topic) {
      setSession(null);
      return;
    }
    setSession({
      questions: pickTopicTest(subject, topic, TOPIC_TEST_LENGTH),
      index: 0,
      selected: null,
      answers: [],
      phase: 'playing',
    });
  }, [subject, topic]);

  if (!topic || !session) return null;

  const meta = SUBJECTS[subject];
  const { questions, index, selected, answers, phase } = session;
  const question = questions[index];

  if (questions.length === 0) {
    return (
      <Modal open onClose={onClose} size="md" label="Topic test">
        <ModalHead
          title="No questions yet"
          subtitle={`${meta.name} · ${topic}`}
          onClose={onClose}
          leading={<Avatar id={meta.mascot} size={44} />}
        />
        <div className={modalBody}>
          <p className={formNote}>This topic has no questions in the bank yet. Try another topic.</p>
        </div>
        <div className={modalFoot}>
          <span className={footHint}>More questions are coming soon.</span>
          <button type="button" className={btn('primary')} onClick={onClose}>
            Close <CheckCircle2 size={17} />
          </button>
        </div>
      </Modal>
    );
  }

  const correctSoFar = answers.filter((answer) => answer.correct).length;

  const selectOption = (optionIndex: number) => {
    if (phase !== 'playing' || selected !== null) return;
    const correct = optionIndex === question.answer;
    if (!correct) playEweehSound();
    setSession({
      ...session,
      selected: optionIndex,
      answers: [...answers, { questionId: question.id, selected: optionIndex, correct }],
    });
  };

  const next = () => {
    if (selected === null) return;
    if (index >= questions.length - 1) {
      setSession({ ...session, phase: 'result' });
      return;
    }
    setSession({ ...session, index: index + 1, selected: null });
  };

  const restart = () => {
    setSession({
      questions: pickTopicTest(subject, topic, TOPIC_TEST_LENGTH),
      index: 0,
      selected: null,
      answers: [],
      phase: 'playing',
    });
  };

  if (phase === 'result') {
    const score = answers.filter((answer) => answer.correct).length;
    const pct = percent(score, questions.length);
    return (
      <Modal open onClose={onClose} size="md" label="Topic test result">
        {pct >= 60 ? <Confetti count={30} /> : null}
        <ModalHead
          title="Test complete"
          subtitle={`${meta.name} · ${topic}`}
          onClose={onClose}
          leading={<Avatar id={meta.mascot} size={44} />}
        />
        <div className={`${modalBody} max-h-[68vh] overflow-y-auto`}>
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <Avatar id={meta.mascot} size={112} />
              <span className="absolute -right-1 -bottom-1 inline-flex size-10 items-center justify-center rounded-full border-2 border-ink bg-yellow text-on-accent">
                <Target size={20} />
              </span>
            </div>
            <span className="mt-3 text-[0.72rem] font-black uppercase tracking-[0.13em] text-link">
              {meta.mascotName} marked your test
            </span>
            <div className="mt-1 font-display text-6xl font-bold leading-none text-ink">{pct}%</div>
            <h3 className="mt-2 font-display text-xl font-semibold text-ink">
              {score} of {questions.length} correct
            </h3>
            <p className="mt-1 max-w-[460px] text-sm font-semibold leading-normal text-ink-soft">
              {pct >= 60
                ? 'Good work. Keep this topic warm with a short review.'
                : 'Read the answers below, then take the test again.'}
            </p>

            <div className="mt-4 flex w-full flex-col gap-2 text-left" aria-label="Topic test answer review">
              {questions.map((item, itemIndex) => {
                const answer = answers.find((entry) => entry.questionId === item.id);
                const isCorrect = Boolean(answer?.correct);
                return (
                  <div
                    key={item.id}
                    className={`flex gap-2.5 rounded-2xl border-2 p-3 ${
                      isCorrect ? 'border-success bg-success-soft' : 'border-danger bg-danger-soft'
                    }`}
                  >
                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-paper font-display text-xs font-bold text-ink">
                      {itemIndex + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold leading-snug text-ink">{item.prompt}</p>
                      <QuestionImage question={item} compact />
                      <small className="mt-1 block text-xs font-semibold leading-snug text-ink-soft">
                        Correct: {item.options[item.answer]}
                        {!isCorrect && answer?.selected !== null && answer?.selected !== undefined
                          ? ` · You chose: ${item.options[answer.selected]}`
                          : ''}
                      </small>
                      {!isCorrect ? (
                        <small className="mt-1 block text-xs font-semibold leading-snug text-ink">{item.explanation}</small>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className={modalFoot}>
          <span className={footHint}>Tests are not saved to your journal.</span>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={btn('paper')} onClick={restart}>
              <RotateCcw size={16} /> Try again
            </button>
            <button type="button" className={btn('primary')} onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  const isCorrect = selected !== null && selected === question.answer;

  return (
    <Modal open onClose={onClose} size="md" label="Topic test">
      <ModalHead
        title="Topic test"
        subtitle={`${meta.name} · ${topic}`}
        onClose={onClose}
        leading={<Avatar id={meta.mascot} size={44} />}
      />
      <div className={`${modalBody} max-h-[68vh] overflow-y-auto`}>
        <ProgressBar value={((index + (selected !== null ? 1 : 0)) / questions.length) * 100} color={meta.deep} />
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-display text-sm font-semibold text-ink-soft">
            Question {index + 1} of {questions.length}
          </span>
          <span className="text-ink-faint" aria-hidden="true">•</span>
          <span className={topicChip}>{question.topic}</span>
          <span className="text-ink-faint" aria-hidden="true">•</span>
          <span className="font-display text-sm font-semibold text-ink-soft">{correctSoFar} correct so far</span>
        </div>

        <h3 className="font-display text-xl font-semibold leading-snug text-ink">{question.prompt}</h3>
        <QuestionImage question={question} />

        <div className="flex flex-col gap-2.5" role="group" aria-label="Answer options">
          {question.options.map((option, optionIndex) => {
            let stateClass = '';
            let letterClass = '';
            if (selected !== null && optionIndex === selected) {
              if (optionIndex === question.answer) {
                stateClass = optionCorrect;
                letterClass = 'bg-success text-on-success';
              } else {
                stateClass = optionWrong;
                letterClass = 'bg-danger text-on-danger';
              }
            }
            return (
              <button
                key={optionIndex}
                type="button"
                className={`${optionBase} ${stateClass}`}
                onClick={() => selectOption(optionIndex)}
                disabled={selected !== null}
                aria-pressed={selected === optionIndex}
              >
                <span className={`${optionLetter} ${letterClass}`}>{String.fromCharCode(65 + optionIndex)}</span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>

        {selected !== null ? (
          <div
            className={`flex gap-3 rounded-2xl border-2 p-3.5 ${
              isCorrect ? 'border-success bg-success-soft' : 'border-danger bg-danger-soft'
            }`}
            role="status"
          >
            <Avatar id={meta.mascot} size={46} />
            <div className="min-w-0 flex-1">
              <strong className={`block font-display text-base font-semibold ${isCorrect ? 'text-success' : 'text-danger'}`}>
                {isCorrect ? `${meta.mascotName} says: Correct!` : `${meta.mascotName} says: Not quite.`}
              </strong>
              <p className="mt-1 text-sm font-semibold leading-normal text-ink">{question.explanation}</p>
            </div>
          </div>
        ) : null}
      </div>
      <div className={modalFoot}>
        <span className={footHint}>
          {selected === null ? 'Choose one answer.' : 'Your score shows as a percentage at the end.'}
        </span>
        <button type="button" className={btn('primary')} onClick={next} disabled={selected === null}>
          {index === questions.length - 1 ? 'See my score' : 'Next question'}
          {index === questions.length - 1 ? <CheckCircle2 size={17} /> : <ChevronRight size={18} />}
        </button>
      </div>
    </Modal>
  );
}
