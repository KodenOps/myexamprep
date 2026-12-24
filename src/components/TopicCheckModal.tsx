import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Flame, ListChecks } from 'lucide-react';
import { pickTopicQuestions, type Question } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { dayKey } from '../lib/date';
import { gradeForPercent, percent } from '../lib/stats';
import { useApp } from '../store/AppStore';
import type { AnswerRecord, LearningLog, TopicAttempt } from '../types';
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

interface CheckSession {
  questions: Question[];
  index: number;
  selected: number | null;
  answers: AnswerRecord[];
  phase: 'playing' | 'result';
  result: TopicAttempt | null;
}

export function TopicCheckModal({ log, onClose }: { log: LearningLog | null; onClose: () => void }) {
  const { recordTopicAttempt } = useApp();
  const [session, setSession] = useState<CheckSession | null>(null);
  const finishingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const logId = log?.id;

  useEffect(() => {
    finishingRef.current = false;
    setSaving(false);
    setError('');
    if (!log) {
      setSession(null);
      return;
    }
    setSession({
      questions: pickTopicQuestions(log.subject, log.topic, 5),
      index: 0,
      selected: null,
      answers: [],
      phase: 'playing',
      result: null,
    });
    // Only reset when a different log is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logId]);

  if (!log || !session) return null;

  const meta = SUBJECTS[log.subject];
  const { questions, index, selected, answers, phase, result } = session;
  const question = questions[index];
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
      const score = answers.filter((answer) => answer.correct).length;
      try {
        const attempt = await recordTopicAttempt({
          logId: log.id,
          subject: log.subject,
          topic: log.topic,
          answers,
          score,
        });
        setSession({ ...session, phase: 'result', result: attempt });
      } catch (saveError) {
        finishingRef.current = false;
        setError(saveError instanceof Error ? saveError.message : 'Could not save your topic check. Try again.');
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
    const securedToday = log.date === dayKey();
    const celebrate = pct >= 60 || securedToday;
    return (
      <Modal open onClose={handleClose} size="md" label="Topic check result">
        {celebrate ? <Confetti count={pct >= 60 ? 34 : 24} /> : null}
        <ModalHead
          title="Topic check complete"
          subtitle={`${meta.name} · ${log.topic}`}
          onClose={handleClose}
          leading={<Avatar id={meta.mascot} size={44} />}
        />
        <div className={`${modalBody} max-h-[68vh] overflow-y-auto`}>
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <Avatar id={meta.mascot} size={112} />
              <span className="absolute -right-1 -bottom-1 inline-flex size-10 items-center justify-center rounded-full border-2 border-ink bg-lime text-on-accent">
                <ListChecks size={20} />
              </span>
            </div>
            <span className="mt-3 text-[0.72rem] font-black uppercase tracking-[0.13em] text-link">
              {meta.mascotName} checked your work
            </span>
            <div className="mt-1 font-display text-6xl font-bold leading-none text-ink">
              {result.score}
              <span className="text-2xl font-semibold text-ink-soft">/{result.total}</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-semibold text-ink">{grade.title}</h3>
            <p className="mt-1 max-w-[460px] text-sm font-semibold leading-normal text-ink-soft">{grade.message}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border-2 border-success bg-success-soft px-3 py-1.5 text-xs font-extrabold text-success">
              {securedToday ? <Flame size={16} /> : <CheckCircle2 size={16} />}
              {securedToday ? 'Day secured — your streak is safe!' : 'Topic check saved'}
            </span>

            <div className="mt-4 flex w-full flex-col gap-2 text-left" aria-label="Topic check answer review">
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
          <span className={footHint}>Logged and checked: that is how streaks grow.</span>
          <button type="button" className={btn('primary')} onClick={handleClose}>
            Back to my journal <ArrowRight size={17} />
          </button>
        </div>
      </Modal>
    );
  }

  const isCorrect = selected !== null && selected === question.answer;

  return (
    <Modal open onClose={handleClose} size="md" label="Topic check">
      <ModalHead
        title="Topic check"
        subtitle={`${meta.name} · ${log.topic}`}
        onClose={handleClose}
        leading={<Avatar id={meta.mascot} size={44} />}
      />
      <div className={`${modalBody} max-h-[68vh] overflow-y-auto`}>
        <ProgressBar value={((index + (selected !== null ? 1 : 0)) / questions.length) * 100} color={meta.deep} />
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
            <Avatar id={meta.mascot} size={46} />
            <div className="min-w-0 flex-1">
              <strong className={`block font-display text-base font-semibold ${isCorrect ? 'text-success' : 'text-danger'}`}>
                {isCorrect ? `${meta.mascotName} says: Correct!` : `${meta.mascotName} says: Not quite.`}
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
            ? `Show ${meta.mascotName} what you remember about ${log.topic}.`
            : 'The check is saved when you finish all 5 questions.'}
        </span>
        <button type="button" className={btn('primary')} onClick={() => void next()} disabled={selected === null || saving}>
          {saving ? (
            'Saving…'
          ) : (
            <>
              {index === questions.length - 1 ? 'Finish check' : 'Next question'}
              {index === questions.length - 1 ? <CheckCircle2 size={17} /> : <ChevronRight size={18} />}
            </>
          )}
        </button>
      </div>
    </Modal>
  );
}
