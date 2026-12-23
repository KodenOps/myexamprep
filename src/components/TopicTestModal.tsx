import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronRight, RotateCcw, Target } from 'lucide-react';
import { pickTopicTest, TOPIC_TEST_LENGTH, type Question } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { playEweehSound } from '../lib/sound';
import { percent } from '../lib/stats';
import type { AnswerRecord, SubjectId } from '../types';
import { QuestionImage } from './QuestionImage';
import { Avatar, Confetti, Modal, ModalHead, ProgressBar } from './ui';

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
        <div className="modal-body quiz-body">
          <p className="form-note">This topic has no questions in the bank yet. Try another topic.</p>
        </div>
        <div className="modal-foot">
          <span className="foot-hint">More questions are coming soon.</span>
          <button type="button" className="btn btn-primary" onClick={onClose}>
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
        <div className="modal-body quiz-body">
          <div className="quiz-result">
            <div className="result-art-wrap">
              <Avatar id={meta.mascot} size={112} />
              <span className="result-art-flame"><Target size={22} /></span>
            </div>
            <span className="result-kicker">{meta.mascotName} marked your test</span>
            <div className="score-big">{pct}%</div>
            <h3 className="result-title">
              {score} of {questions.length} correct
            </h3>
            <p className="result-copy">
              {pct >= 60
                ? 'Good work. Keep this topic warm with a short review.'
                : 'Read the answers below, then take the test again.'}
            </p>

            <div className="result-review" aria-label="Topic test answer review">
              {questions.map((item, itemIndex) => {
                const answer = answers.find((entry) => entry.questionId === item.id);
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
          <span className="foot-hint">Tests are not saved to your journal.</span>
          <div className="test-foot-actions">
            <button type="button" className="btn btn-paper" onClick={restart}>
              <RotateCcw size={16} /> Try again
            </button>
            <button type="button" className="btn btn-primary" onClick={onClose}>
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
      <div className="modal-body quiz-body">
        <ProgressBar value={((index + (selected !== null ? 1 : 0)) / questions.length) * 100} color={meta.deep} />
        <div className="quiz-meta-row">
          <span className="quiz-counter">
            Question {index + 1} of {questions.length}
          </span>
          <span className="meta-divider" aria-hidden="true">•</span>
          <span className="topic-chip">{question.topic}</span>
          <span className="meta-divider" aria-hidden="true">•</span>
          <span className="quiz-counter">{correctSoFar} correct so far</span>
        </div>

        <h3 className="question-text">{question.prompt}</h3>
        <QuestionImage question={question} />

        <div className="options-list" role="group" aria-label="Answer options">
          {question.options.map((option, optionIndex) => {
            let className = 'option-btn';
            if (selected !== null) {
              if (optionIndex === selected) className += optionIndex === question.answer ? ' correct' : ' wrong';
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
      </div>
      <div className="modal-foot">
        <span className="foot-hint">
          {selected === null ? 'Choose one answer.' : 'Your score shows as a percentage at the end.'}
        </span>
        <button type="button" className="btn btn-primary" onClick={next} disabled={selected === null}>
          {index === questions.length - 1 ? 'See my score' : 'Next question'}
          {index === questions.length - 1 ? <CheckCircle2 size={17} /> : <ChevronRight size={18} />}
        </button>
      </div>
    </Modal>
  );
}
