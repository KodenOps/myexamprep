import type { Question } from '../data/questions';

export function QuestionImage({ question, compact = false }: { question: Question; compact?: boolean }) {
  if (!question.image) return null;
  return (
    <figure className={`question-figure${compact ? ' compact' : ''}`}>
      <img src={question.image} alt={question.imageAlt || 'Diagram for this question'} loading="lazy" />
    </figure>
  );
}
