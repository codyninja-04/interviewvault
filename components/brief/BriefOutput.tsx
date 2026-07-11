'use client';

import Link from 'next/link';
import { renderMarkdown, readTime } from '@/lib/markdown';
import type { InterviewQuestion } from '@/lib/types';

// Renders a generated brief as a proper document, with an estimated read time and
// the re-review questions surfaced inline so the whole thing is actionable from
// one screen.
export default function BriefOutput({
  markdown,
  reviewQuestions = [],
}: {
  markdown: string;
  reviewQuestions?: Pick<
    InterviewQuestion,
    'id' | 'question_text' | 'key_insight' | 'self_performance_rating'
  >[];
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-xs uppercase tracking-wide text-muted">
          {readTime(markdown)}
        </span>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted transition hover:text-ink"
        >
          Print
        </button>
      </div>

      <article
        className="ai-prose text-sm"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(markdown) }}
      />

      {reviewQuestions.length > 0 && (
        <div className="mt-8 border-t border-border pt-6">
          <h3 className="mb-3 text-sm font-semibold text-ink">
            Re-review these tonight
          </h3>
          <div className="space-y-2">
            {reviewQuestions.map((q) => (
              <Link
                key={q.id}
                href={`/vault/${q.id}`}
                className="block rounded-xl border border-border bg-background p-4 transition hover:border-primary/40"
              >
                <p className="line-clamp-2 text-sm text-ink">{q.question_text}</p>
                {q.key_insight && (
                  <p className="mt-1.5 text-xs italic text-insight/90">{q.key_insight}</p>
                )}
                {q.self_performance_rating != null && (
                  <p className="mt-1 text-[11px] text-muted">
                    Last rated {q.self_performance_rating}/5
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
