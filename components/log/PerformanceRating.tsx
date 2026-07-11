'use client';

import { ratingColor } from '@/lib/format';

// A one to five rating shown as filled bars, coloured red through green. Used
// interactively on the log form and read only on cards. Bars, not stars, so the
// colour does the talking and it stays legible small.
export default function PerformanceRating({
  value,
  onChange,
  size = 'md',
}: {
  value: number | null;
  onChange?: (v: number) => void;
  size?: 'sm' | 'md' | 'lg';
}) {
  const interactive = typeof onChange === 'function';
  const heights = { sm: 'h-2', md: 'h-3', lg: 'h-4' } as const;
  const widths = { sm: 'w-5', md: 'w-7', lg: 'w-9' } as const;

  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Self rating">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = value != null && n <= value;
        const bar = (
          <span
            className={`${heights[size]} ${widths[size]} rounded-sm border transition ${
              filled ? 'border-transparent' : 'border-border bg-transparent'
            }`}
            style={filled ? { backgroundColor: ratingColor(value) } : undefined}
          />
        );
        return interactive ? (
          <button
            key={n}
            type="button"
            aria-label={`${n} out of 5`}
            onClick={() => onChange?.(n)}
            className="rounded-sm outline-none focus:ring-2 focus:ring-primary"
          >
            {bar}
          </button>
        ) : (
          <span key={n}>{bar}</span>
        );
      })}
      {value != null && (
        <span className="ml-1 text-xs tabular text-muted">{value}/5</span>
      )}
    </div>
  );
}
