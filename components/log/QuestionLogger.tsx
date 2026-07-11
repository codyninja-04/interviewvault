'use client';

import { useState } from 'react';
import PerformanceRating from './PerformanceRating';
import TagSelector from './TagSelector';
import { QUICK_QUESTION_TYPES, DIFFICULTIES } from '@/lib/constants';
import { questionTypeLabel } from '@/lib/format';
import type { Difficulty, QuestionType } from '@/lib/types';

// One question inside the log form. Holds everything the user captures for a
// single question, and the button that asks Claude for the ideal answer without
// leaving the form.
export interface QuestionDraft {
  key: string;
  question_text: string;
  question_type: QuestionType | null;
  topic_tags: string[];
  difficulty: Difficulty | null;
  my_answer: string;
  self_performance_rating: number | null;
  time_taken_minutes: string;
  got_hint: boolean;
  completed_fully: boolean;
  needs_more_practice: boolean;
  // Populated when Claude generates an ideal answer during logging.
  ideal_answer: string | null;
  key_insight: string | null;
  what_i_missed: string | null;
  time_to_solve: string | null;
}

export function emptyQuestion(): QuestionDraft {
  return {
    key: Math.random().toString(36).slice(2),
    question_text: '',
    question_type: 'algorithm',
    topic_tags: [],
    difficulty: 'medium',
    my_answer: '',
    self_performance_rating: null,
    time_taken_minutes: '',
    got_hint: false,
    completed_fully: true,
    needs_more_practice: false,
    ideal_answer: null,
    key_insight: null,
    what_i_missed: null,
    time_to_solve: null,
  };
}

const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted';
const fieldClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary';

export default function QuestionLogger({
  index,
  question,
  companyName,
  isPro,
  pastTags,
  onChange,
  onRemove,
}: {
  index: number;
  question: QuestionDraft;
  companyName: string;
  isPro: boolean;
  pastTags: string[];
  onChange: (q: QuestionDraft) => void;
  onRemove: () => void;
}) {
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  function set<K extends keyof QuestionDraft>(key: K, value: QuestionDraft[K]) {
    onChange({ ...question, [key]: value });
  }

  async function generateIdeal() {
    if (!question.question_text.trim()) {
      setAiError('Write the question first.');
      return;
    }
    if (!companyName.trim()) {
      setAiError('Add the company name in step one first.');
      return;
    }
    setGenerating(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ideal-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question_text: question.question_text,
          question_type: question.question_type,
          topic_tags: question.topic_tags,
          difficulty: question.difficulty,
          company_name: companyName,
          my_answer: question.my_answer || null,
          time_taken_minutes: question.time_taken_minutes
            ? Number(question.time_taken_minutes)
            : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error ?? 'Could not generate an answer.');
        return;
      }
      onChange({
        ...question,
        ideal_answer: data.result.ideal_answer,
        key_insight: data.result.key_insight,
        what_i_missed: data.result.what_i_missed,
        time_to_solve: data.result.time_to_solve,
      });
    } catch {
      setAiError('Something went wrong. Try again.');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">Question {index + 1}</h3>
        <button
          type="button"
          onClick={onRemove}
          className="text-xs text-muted transition hover:text-destructive"
        >
          Remove
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className={labelClass}>The question</label>
          <textarea
            value={question.question_text}
            onChange={(e) => set('question_text', e.target.value)}
            rows={2}
            placeholder="Given an array of integers, return the length of the longest..."
            className={fieldClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Type</label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_QUESTION_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set('question_type', t)}
                  className={`rounded-full px-2.5 py-1 text-xs transition ${
                    question.question_type === t
                      ? 'bg-primary text-white'
                      : 'border border-border text-muted hover:text-ink'
                  }`}
                >
                  {questionTypeLabel(t)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className={labelClass}>Difficulty</label>
            <div className="flex flex-wrap gap-1.5">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => set('difficulty', d.key)}
                  className={`rounded-full px-2.5 py-1 text-xs transition ${
                    question.difficulty === d.key
                      ? 'bg-raised text-ink'
                      : 'border border-border text-muted hover:text-ink'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className={labelClass}>Topic tags</label>
          <TagSelector
            selected={question.topic_tags}
            onChange={(tags) => set('topic_tags', tags)}
            suggestions={pastTags}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Self rating</label>
            <PerformanceRating
              value={question.self_performance_rating}
              onChange={(v) => set('self_performance_rating', v)}
            />
          </div>
          <div>
            <label className={labelClass}>Time taken (min)</label>
            <input
              type="number"
              min={0}
              value={question.time_taken_minutes}
              onChange={(e) => set('time_taken_minutes', e.target.value)}
              className={fieldClass}
            />
          </div>
          <div className="flex flex-col gap-2 pt-6">
            <label className="flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={question.got_hint}
                onChange={(e) => set('got_hint', e.target.checked)}
                className="accent-primary"
              />
              Needed a hint
            </label>
            <label className="flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={question.completed_fully}
                onChange={(e) => set('completed_fully', e.target.checked)}
                className="accent-primary"
              />
              Finished it
            </label>
          </div>
        </div>

        <div>
          <label className={labelClass}>What I actually answered</label>
          <textarea
            value={question.my_answer}
            onChange={(e) => set('my_answer', e.target.value)}
            rows={3}
            placeholder="Optional, but the honest version is what makes the ideal answer useful later."
            className={fieldClass}
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={question.needs_more_practice}
              onChange={(e) => set('needs_more_practice', e.target.checked)}
              className="accent-primary"
            />
            Flag for review
          </label>
        </div>

        {/* AI ideal answer */}
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">Ideal answer</p>
              <p className="text-xs text-muted">
                {isPro
                  ? 'Let Claude write the answer you should work toward.'
                  : 'Generating ideal answers is a Pro feature.'}
              </p>
            </div>
            <button
              type="button"
              onClick={generateIdeal}
              disabled={!isPro || generating}
              className="shrink-0 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/20 disabled:opacity-50"
            >
              {generating ? 'Generating…' : question.ideal_answer ? 'Regenerate' : 'Generate with AI'}
            </button>
          </div>
          {aiError && <p className="mt-2 text-xs text-destructive">{aiError}</p>}
          {question.key_insight && (
            <div className="mt-3 rounded-lg bg-insight/10 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-insight">
                Key insight
              </p>
              <p className="mt-1 text-sm italic text-insight">{question.key_insight}</p>
            </div>
          )}
          {question.ideal_answer && (
            <details className="mt-3">
              <summary className="cursor-pointer text-xs text-muted hover:text-ink">
                View full ideal answer
              </summary>
              <p className="ai-prose mt-2 whitespace-pre-wrap text-sm text-ink">
                {question.ideal_answer}
              </p>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
