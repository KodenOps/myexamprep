import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Zap } from 'lucide-react';
import { pickDailyQuiz, type Question } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { gradeForPercent, percent } from '../lib/stats';
import { useApp } from '../store/AppStore';
import type { AnswerRecord, DailyQuizAttempt } from '../types';
import { QuestionImage } from './QuestionImage';
import { Avatar, Confetti, Modal, ModalHead, ProgressBar, SubjectChip } from './ui';
import {
  btn,
  footHint,
  formError,
  modalBody,
  modalFoot,
  optionBase,
  optionCorrect,
  optionDimmed,
  optionLetter,
  optionWrong,
  topicChip,
} from '../lib/ui';

interface QuizSession {
  questions: Question[];
  index: number;
  selected: number | null;
  answers: AnswerRecord[];
  phase: 'playing' | 'result';
  result: DailyQuizAttempt | null;
}

export function DailyQuizModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, recordQuizAttempt } = useApp();
  const profile = state.profile;
  const [session, setSession] = useState<QuizSession | null>(null);
  const finishingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    finishingRef.current = false;
    setSaving(false);
    setError('');
    if (!open || !profile) {
      setSession(null);
      return;
    }
    setSession({
      questions: pickDailyQuiz(profile.subjects),
      index: 0,
      selected: null,
      answers: [],
      phase: 'playing',
      result: null,
    });
  }, [open, profile]);

  if (!open || !profile || !session) return null;

  const { questions, index, selected, answers, phase, result } = session;
  const question = questions[index];
  const subjectMeta = SUBJECTS[question.subject];

  const handleClose = () => onClose();

  const selectOption = (optionIndex: number) => {
    if (phase !== 'playing' || selected !== null) return;
    const correct = optionIndex === question.answer;
    setSession({
      ...session,
      selected: optionIndex,
      answers: [...answers, { questionId: question.id, selected: optionIndex, correct }],
    });
  };

  const next = async () => {
    if (selected === null || saving) return;
    if (index >= questions.length - 1) {
      if (finishingRef.current) return;
      finishingRef.current = true;
      setSaving(true);
      setError('');
      try {
        const attempt = await recordQuizAttempt(answers);
        setSession({ ...session, phase: 'result', result: attempt });
      } catch (saveError) {
        finishingRef.current = false;
        setError(saveError instanceof Error ? saveError.message : 'Could not save your Daily Spark. Try again.');
      } finally {
        setSaving(false);
      }
      return;
    }
    setSession({ ...session, index: index + 1, selected: null });
  };

  if (phase === 'result' && result) {
    const pct = percent(result.score, result.total);
    const grade = gradeForPercent(pct);
    return (
      <Modal open={open} onClose={handleClose} size="md" label="Daily Spark result">
        {pct >= 60 ? <Confetti count={34} /> : null}
        <ModalHead
          title="Daily Spark complete"
          subtitle={`${result.total} quick questions, done and dusted.`}
          onClose={handleClose}
          leading={
            <span className="inline-flex size-11 items-center justify-center rounded-2xl border-2 border-ink bg-yellow text-on-accent">
              <Zap size={20} />
            </span>
          }
        />
        <div className={`${modalBody} max-h-[68vh] overflow-y-auto`}>
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <Avatar id={profile.avatar} size={112} />
              <span className="absolute -right-1 -bottom-1 inline-flex size-10 items-center justify-center rounded-full border-2 border-ink bg-yellow text-on-accent">
                <Zap size={20} />
              </span>
            </div>
            <span className="mt-3 text-[0.72rem] font-black uppercase tracking-[0.13em] text-link">TODAY&apos;S SPARK</span>
            <div className="mt-1 font-display text-6xl font-bold leading-none text-ink">
              {result.score}
              <span className="text-2xl font-semibold text-ink-soft">/{result.total}</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-semibold text-ink">{grade.title}</h3>
            <p className="mt-1 max-w-[460px] text-sm font-semibold leading-normal text-ink-soft">{grade.message}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border-2 border-success bg-success-soft px-3 py-1.5 text-xs font-extrabold text-success">
              <CheckCircle2 size={16} /> Recorded in your progress
            </span>

            <div className="mt-4 flex w-full flex-col gap-2 text-left" aria-label="Daily Spark answer review">
              {questions.map((item, itemIndex) => {
                const answer = result.answers.find((entry) => entry.questionId === item.id);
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
                          : !isCorrect
                            ? ' · Skipped'
                            : ''}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className={modalFoot}>
          <span className={footHint}>Come back tomorrow for a fresh Spark.</span>
          <button type="button" className={btn('primary')} onClick={handleClose}>
            Back to my prep <ArrowRight size={17} />
          </button>
        </div>
      </Modal>
    );
  }

  const isCorrect = selected !== null && selected === question.answer;

  return (
    <Modal open={open} onClose={handleClose} size="md" label="Daily Spark quiz">
      <ModalHead
        title="Daily Spark"
        subtitle="10 quick questions to wake up your memory."
        onClose={handleClose}
        leading={
          <span className="inline-flex size-11 items-center justify-center rounded-2xl border-2 border-ink bg-yellow text-on-accent">
            <Zap size={20} />
          </span>
        }
      />
      <div className={`${modalBody} max-h-[68vh] overflow-y-auto`}>
        <ProgressBar value={((index + (selected !== null ? 1 : 0)) / questions.length) * 100} color="var(--c-primary)" />
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-display text-sm font-semibold text-ink-soft">
            Question {index + 1} of {questions.length}
          </span>
          <span className="text-ink-faint" aria-hidden="true">•</span>
          <SubjectChip subject={question.subject} />
          <span className={topicChip}>{question.topic}</span>
        </div>

        <h3 className="font-display text-xl font-semibold leading-snug text-ink">{question.prompt}</h3>
        <QuestionImage question={question} />

        <div className="flex flex-col gap-2.5" role="group" aria-label="Answer options">
          {question.options.map((option, optionIndex) => {
            let stateClass = '';
            let letterClass = '';
            if (selected !== null) {
              if (optionIndex === question.answer) {
                stateClass = optionCorrect;
                letterClass = 'bg-success text-on-success';
              } else if (optionIndex === selected) {
                stateClass = optionWrong;
                letterClass = 'bg-danger text-on-danger';
              } else {
                stateClass = optionDimmed;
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
            <Avatar id={subjectMeta.mascot} size={46} />
            <div className="min-w-0 flex-1">
              <strong className={`block font-display text-base font-semibold ${isCorrect ? 'text-success' : 'text-danger'}`}>
                {isCorrect ? `${subjectMeta.mascotName} says: Correct!` : `${subjectMeta.mascotName} says: Not quite.`}
              </strong>
              <p className="mt-1 text-sm font-semibold leading-normal text-ink">{question.explanation}</p>
            </div>
          </div>
        ) : null}
        {error ? <p className={formError} role="alert">{error}</p> : null}
      </div>
      <div className={modalFoot}>
        <span className={footHint}>
          {selected === null
            ? 'Pick the option that fits best.'
            : 'Read the explanation. It will help it stick.'}
        </span>
        <button type="button" className={btn('primary')} onClick={() => void next()} disabled={selected === null || saving}>
          {saving ? (
            'Saving…'
          ) : (
            <>
              {index === questions.length - 1 ? 'See my Spark score' : 'Next question'}
              {index === questions.length - 1 ? <Zap size={17} /> : <ChevronRight size={18} />}
            </>
          )}
        </button>
      </div>
    </Modal>
  );
}
