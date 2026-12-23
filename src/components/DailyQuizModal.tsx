import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Zap } from 'lucide-react';
import { pickDailyQuiz, type Question } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { gradeForPercent, percent } from '../lib/stats';
import { useApp } from '../store/AppStore';
import type { AnswerRecord, DailyQuizAttempt } from '../types';
import { QuestionImage } from './QuestionImage';
import { Avatar, Confetti, Modal, ModalHead, ProgressBar, SubjectChip } from './ui';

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

  if (!profile || !session) return null;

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
          leading={<span className="spark-badge"><Zap size={20} /></span>}
        />
        <div className="modal-body quiz-body">
          <div className="quiz-result">
            <div className="result-art-wrap">
              <Avatar id={profile.avatar} size={112} />
              <span className="result-art-flame"><Zap size={22} /></span>
            </div>
            <span className="result-kicker">TODAY&apos;S SPARK</span>
            <div className="score-big">
              {result.score}
              <span>/{result.total}</span>
            </div>
            <h3 className="result-title">{grade.title}</h3>
            <p className="result-copy">{grade.message}</p>
            <span className="recorded-pill">
              <CheckCircle2 size={16} /> Recorded in your progress
            </span>

            <div className="result-review" aria-label="Daily Spark answer review">
              {questions.map((item, itemIndex) => {
                const answer = result.answers.find((entry) => entry.questionId === item.id);
                const isCorrect = Boolean(answer?.correct);
                return (
                  <div key={item.id} className={`result-review-row ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
                    <span className="review-row-num">{itemIndex + 1}</span>
                    <div>
                      <p>{item.prompt}</p>
                      <QuestionImage question={item} compact />
                      <small>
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
        <div className="modal-foot">
          <span className="foot-hint">Come back tomorrow for a fresh Spark.</span>
          <button type="button" className="btn btn-primary" onClick={handleClose}>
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
        leading={<span className="spark-badge"><Zap size={20} /></span>}
      />
      <div className="modal-body quiz-body">
        <ProgressBar value={((index + (selected !== null ? 1 : 0)) / questions.length) * 100} color="var(--purple)" />
        <div className="quiz-meta-row">
          <span className="quiz-counter">
            Question {index + 1} of {questions.length}
          </span>
          <span className="meta-divider" aria-hidden="true">•</span>
          <SubjectChip subject={question.subject} />
          <span className="topic-chip">{question.topic}</span>
        </div>

        <h3 className="question-text">{question.prompt}</h3>
        <QuestionImage question={question} />

        <div className="options-list" role="group" aria-label="Answer options">
          {question.options.map((option, optionIndex) => {
            let className = 'option-btn';
            if (selected !== null) {
              if (optionIndex === question.answer) className += ' correct';
              else if (optionIndex === selected) className += ' wrong';
              else className += ' dimmed';
            }
            return (
              <button
                key={optionIndex}
                type="button"
                className={className}
                onClick={() => selectOption(optionIndex)}
                disabled={selected !== null}
                aria-pressed={selected === optionIndex}
              >
                <span className="option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                <span className="option-text">{option}</span>
              </button>
            );
          })}
        </div>

        {selected !== null ? (
          <div className={`feedback-box ${isCorrect ? 'good' : 'bad'}`} role="status">
            <Avatar id={subjectMeta.mascot} size={46} />
            <div>
              <strong className="feedback-title">
                {isCorrect ? `${subjectMeta.mascotName} says: Correct!` : `${subjectMeta.mascotName} says: Not quite.`}
              </strong>
              <p className="feedback-text">{question.explanation}</p>
            </div>
          </div>
        ) : null}
        {error ? <p className="form-error" role="alert">{error}</p> : null}
      </div>
      <div className="modal-foot">
        <span className="foot-hint">
          {selected === null
            ? 'Pick the option that fits best.'
            : 'Read the explanation. It will help it stick.'}
        </span>
        <button type="button" className="btn btn-primary" onClick={() => void next()} disabled={selected === null || saving}>
          {saving ? 'Saving…' : <>{index === questions.length - 1 ? 'See my Spark score' : 'Next question'}{index === questions.length - 1 ? <Zap size={17} /> : <ChevronRight size={18} />}</>}
        </button>
      </div>
    </Modal>
  );
}
