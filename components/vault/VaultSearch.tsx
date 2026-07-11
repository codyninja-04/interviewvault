'use client';

import { useEffect, useState } from 'react';
import QuestionCard from './QuestionCard';
import { QUESTION_TYPES } from '@/lib/constants';
import type { InterviewQuestion, QuestionType } from '@/lib/types';

// The vault's interactive surface: search, a type filter, and a sort. Starts from
// the server rendered list so there is no empty flash, then re-queries the search
// endpoint whenever the controls change. Debounced so typing does not hammer it.

const FILTER_TYPES: { key: QuestionType | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  ...QUESTION_TYPES.filter((t) =>
    ['algorithm', 'system_design', 'behavioral', 'sql'].includes(t.key)
  ).map((t) => ({ key: t.key, label: t.label })),
];

const SORTS = [
  { key: 'recent', label: 'Most recent' },
  { key: 'lowest', label: 'Lowest rated' },
  { key: 'review', label: 'Needs review' },
];

export default function VaultSearch({
  initialQuestions,
}: {
  initialQuestions: InterviewQuestion[];
}) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<string>('all');
  const [sort, setSort] = useState('recent');
  const [questions, setQuestions] = useState(initialQuestions);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Skip the initial render, the server list is already correct for it.
    const controller = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (type !== 'all') params.set('type', type);
      params.set('sort', sort);
      try {
        const res = await fetch(`/api/questions/search?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (res.ok) setQuestions(data.questions ?? []);
      } catch {
        // Aborted or offline, keep the current list.
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [query, type, sort]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search your questions, answers and tags..."
        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-ink outline-none focus:border-primary"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTER_TYPES.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setType(f.key)}
              className={`rounded-full px-3 py-1.5 text-xs transition ${
                type === f.key
                  ? 'bg-primary text-white'
                  : 'border border-border text-muted hover:text-ink'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-ink outline-none focus:border-primary"
        >
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5 space-y-3">
        {loading && questions.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">Searching…</p>
        ) : questions.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            No questions match. Try a different search or clear the filters.
          </p>
        ) : (
          questions.map((q) => <QuestionCard key={q.id} question={q} />)
        )}
      </div>
    </div>
  );
}
