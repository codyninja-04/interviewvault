import Link from 'next/link';
import PerformanceRating from '@/components/log/PerformanceRating';
import { formatDate, questionTypeColor, questionTypeLabel, tagLabel, difficultyLabel } from '@/lib/format';
import type { InterviewQuestion } from '@/lib/types';

// A single question in the vault list. Shows enough to recognise it at a glance:
// the question, its tags, where and when, the self rating, and whether it is
// flagged for review.
export default function QuestionCard({ question }: { question: InterviewQuestion }) {
  return (
    <Link
      href={`/vault/${question.id}`}
      className="block rounded-2xl border border-border bg-surface p-5 transition hover:border-primary/40"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="line-clamp-2 text-[15px] font-medium leading-relaxed text-ink">
          {question.question_text}
        </p>
        {question.needs_more_practice && (
          <span className="shrink-0 rounded-full bg-timing/15 px-2 py-0.5 text-[11px] font-medium text-timing">
            Review
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span
          className="rounded-full px-2 py-0.5 text-[11px] font-medium text-white"
          style={{ backgroundColor: questionTypeColor(question.question_type) }}
        >
          {questionTypeLabel(question.question_type)}
        </span>
        {question.difficulty && (
          <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted">
            {difficultyLabel(question.difficulty)}
          </span>
        )}
        {question.topic_tags?.slice(0, 3).map((t) => (
          <span key={t} className="rounded-full bg-raised px-2 py-0.5 text-[11px] text-muted">
            {tagLabel(t)}
          </span>
        ))}
        {question.topic_tags?.length > 3 && (
          <span className="text-[11px] text-muted">+{question.topic_tags.length - 3}</span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs uppercase tracking-wide text-muted">
          {question.company_name} · {formatDate(question.created_at)}
        </p>
        <PerformanceRating value={question.self_performance_rating} size="sm" />
      </div>
    </Link>
  );
}
