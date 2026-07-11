'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { markReviewed, toggleNeedsPractice, saveIdealAnswer } from '@/app/(app)/actions';
import { renderMarkdown } from '@/lib/markdown';
import type { InterviewQuestion } from '@/lib/types';

// The interactive heart of a question's detail page: my answer, the ideal answer,
// the amber key insight box, and the actions that keep the loop going, regenerate
// with AI, edit the ideal by hand, flag or clear for review.
export default function IdealAnswerView({
  question,
  isPro,
}: {
  question: InterviewQuestion;
  isPro: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(question);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(question.ideal_answer ?? '');
  const [busy, setBusy] = useState(false);

  async function regenerate() {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch('/api/ideal-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: q.id,
          question_text: q.question_text,
          question_type: q.question_type,
          topic_tags: q.topic_tags,
          difficulty: q.difficulty,
          company_name: q.company_name,
          my_answer: q.my_answer,
          time_taken_minutes: q.time_taken_minutes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Could not generate an answer.');
        return;
      }
      setQ((prev) => ({
        ...prev,
        ideal_answer: data.result.ideal_answer,
        ideal_answer_generated_by: 'claude',
        key_insight: data.result.key_insight,
        what_i_missed: data.result.what_i_missed,
        time_to_solve: data.result.time_to_solve,
      }));
      setDraft(data.result.ideal_answer);
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setGenerating(false);
    }
  }

  async function saveEdit() {
    setBusy(true);
    await saveIdealAnswer(q.id, draft);
    setQ((prev) => ({ ...prev, ideal_answer: draft, ideal_answer_generated_by: 'user' }));
    setEditing(false);
    setBusy(false);
  }

  async function onMarkReviewed() {
    setBusy(true);
    await markReviewed(q.id);
    setQ((prev) => ({ ...prev, needs_more_practice: false, reviewed_count: prev.reviewed_count + 1 }));
    setBusy(false);
    router.refresh();
  }

  async function onToggleReview() {
    setBusy(true);
    const next = !q.needs_more_practice;
    await toggleNeedsPractice(q.id, next);
    setQ((prev) => ({ ...prev, needs_more_practice: next }));
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {/* Key insight, the single most valuable thing on the page. */}
      {q.key_insight && (
        <div className="rounded-2xl border-l-4 border-insight bg-insight/10 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-insight">
            Key insight
          </p>
          <p className="mt-1.5 text-[15px] italic leading-relaxed text-insight">
            {q.key_insight}
          </p>
          {q.time_to_solve && (
            <p className="mt-2 text-xs text-insight/80">Target pace: {q.time_to_solve}</p>
          )}
        </div>
      )}

      {/* My answer */}
      {q.my_answer && (
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="mb-2 text-sm font-semibold text-ink">What I actually answered</h2>
          <p className="ai-prose whitespace-pre-wrap text-sm text-muted">{q.my_answer}</p>
        </section>
      )}

      {/* What I missed */}
      {q.what_i_missed && (
        <section className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
          <h2 className="mb-2 text-sm font-semibold text-destructive">What I missed</h2>
          <p className="ai-prose whitespace-pre-wrap text-sm text-ink">{q.what_i_missed}</p>
        </section>
      )}

      {/* Ideal answer */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink">Ideal answer</h2>
          <div className="flex items-center gap-2">
            {q.ideal_answer && !editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted transition hover:text-ink"
              >
                Edit
              </button>
            )}
            <button
              type="button"
              onClick={regenerate}
              disabled={!isPro || generating}
              className="rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/20 disabled:opacity-50"
            >
              {generating ? 'Generating…' : q.ideal_answer ? 'Regenerate' : 'Generate with AI'}
            </button>
          </div>
        </div>
        {error && <p className="mb-2 text-xs text-destructive">{error}</p>}

        {editing ? (
          <div>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={12}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setDraft(q.ideal_answer ?? '');
                }}
                className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveEdit}
                disabled={busy}
                className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white disabled:opacity-60"
              >
                Save
              </button>
            </div>
          </div>
        ) : q.ideal_answer ? (
          <>
            <div
              className="ai-prose text-sm text-ink"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(q.ideal_answer) }}
            />
            {q.ideal_answer_generated_by && (
              <p className="mt-3 text-[11px] uppercase tracking-wide text-muted">
                {q.ideal_answer_generated_by === 'claude'
                  ? 'Generated by Claude'
                  : q.ideal_answer_generated_by === 'user'
                    ? 'Written by you'
                    : 'Claude, edited by you'}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-muted">
            No ideal answer yet.{' '}
            {isPro
              ? 'Generate one with AI, or edit to write your own.'
              : 'Generating ideal answers is a Pro feature. You can still write your own by upgrading.'}
          </p>
        )}
      </section>

      {/* Review controls */}
      <div className="flex flex-wrap items-center gap-2">
        {q.needs_more_practice ? (
          <button
            type="button"
            onClick={onMarkReviewed}
            disabled={busy}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
          >
            Mark as reviewed
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleReview}
            disabled={busy}
            className="rounded-lg border border-border px-4 py-2 text-sm text-muted transition hover:text-ink disabled:opacity-60"
          >
            Flag for review
          </button>
        )}
        {q.reviewed_count > 0 && (
          <span className="text-xs text-muted">Reviewed {q.reviewed_count}×</span>
        )}
      </div>
    </div>
  );
}
