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
        <div className="modal-body quiz-body">
          <div className="quiz-result">
            <div className="result-art-wrap">
              <Avatar id={meta.mascot} size={112} />
              <span className="result-art-flame"><ListChecks size={22} /></span>
            </div>
            <span className="result-kicker">{meta.mascotName} checked your work</span>
            <div className="score-big">
              {result.score}
              <span>/{result.total}</span>
            </div>
            <h3 className="result-title">{grade.title}</h3>
            <p className="result-copy">{grade.message}</p>
            <span className="recorded-pill">
              {securedToday ? <Flame size={16} /> : <CheckCircle2 size={16} />}
              {securedToday ? 'Day secured — your streak is safe!' : 'Topic check saved'}
            </span>

            <div className="result-review" aria-label="Topic check answer review">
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
                          : ''}
                      </small>
                      {!isCorrect ? <small className="review-why">{item.explanation}</small> : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="modal-foot">
          <span className="foot-hint">Logged and checked: that is how streaks grow.</span>
          <button type="button" className="btn btn-primary" onClick={handleClose}>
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
      <div className="modal-body quiz-body">
        <ProgressBar value={((index + (selected !== null ? 1 : 0)) / questions.length) * 100} color={meta.deep} />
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
            <Avatar id={meta.mascot} size={46} />
            <div>
              <strong className="feedback-title">
                {isCorrect ? `${meta.mascotName} says: Correct!` : `${meta.mascotName} says: Not quite.`}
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
            ? `Show ${meta.mascotName} what you remember about ${log.topic}.`
            : 'The check is saved when you finish all 5 questions.'}
        </span>
        <button type="button" className="btn btn-primary" onClick={() => void next()} disabled={selected === null || saving}>
          {saving ? 'Saving…' : <>{index === questions.length - 1 ? 'Finish check' : 'Next question'}{index === questions.length - 1 ? <CheckCircle2 size={17} /> : <ChevronRight size={18} />}</>}
        </button>
      </div>
    </Modal>
  );
}
