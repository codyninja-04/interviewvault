'use client';

import { useMemo, useState } from 'react';
import { tagLabel } from '@/lib/format';
import { COMMON_TOPIC_TAGS } from '@/lib/constants';

// A lightweight multi select for topic tags. Suggestions come from the user's own
// past tags first, then the common preset list. Free typing adds a new tag on
// Enter, so nothing here is a closed vocabulary.
export default function TagSelector({
  selected,
  onChange,
  suggestions = [],
}: {
  selected: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
}) {
  const [draft, setDraft] = useState('');

  const pool = useMemo(() => {
    const seen = new Set(selected);
    const merged = [...suggestions, ...COMMON_TOPIC_TAGS];
    const unique: string[] = [];
    for (const t of merged) {
      if (!seen.has(t) && !unique.includes(t)) unique.push(t);
    }
    if (draft.trim()) {
      const d = draft.trim().toLowerCase();
      return unique.filter((t) => t.includes(d)).slice(0, 10);
    }
    return unique.slice(0, 12);
  }, [selected, suggestions, draft]);

  function add(tag: string) {
    const clean = tag.trim().toLowerCase().replace(/\s+/g, '_');
    if (!clean || selected.includes(clean)) return;
    onChange([...selected, clean]);
    setDraft('');
  }

  function remove(tag: string) {
    onChange(selected.filter((t) => t !== tag));
  }

  return (
    <div>
      {selected.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {selected.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => remove(t)}
              className="group inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-1 text-xs text-primary"
            >
              {tagLabel(t)}
              <span className="text-primary/60 group-hover:text-primary">×</span>
            </button>
          ))}
        </div>
      )}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            add(draft);
          }
        }}
        placeholder="Type a topic and press Enter, or pick below"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary"
      />
      {pool.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {pool.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => add(t)}
              className="rounded-full border border-border px-2.5 py-1 text-xs text-muted transition hover:border-primary hover:text-ink"
            >
              {tagLabel(t)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
