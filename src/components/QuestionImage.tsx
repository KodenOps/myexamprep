import type { Question } from '../data/questions';

export function QuestionImage({ question, compact = false }: { question: Question; compact?: boolean }) {
  if (!question.image) return null;
  return (
    <figure
      className={`flex justify-center rounded-2xl border-2 border-line bg-white ${
        compact ? 'my-2 rounded-xl p-1.5' : 'mt-3 mb-4 p-2.5'
      }`}
    >
      <img
        src={question.image}
        alt={question.imageAlt || 'Diagram for this question'}
        loading="lazy"
        className={`h-auto w-auto max-w-full object-contain ${compact ? 'max-h-[140px]' : 'max-h-[240px]'}`}
      />
    </figure>
  );
}
