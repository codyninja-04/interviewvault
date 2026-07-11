import type {
  Difficulty,
  InterviewFormat,
  Outcome,
  QuestionType,
  RoundType,
} from './types';
import { QUESTION_TYPES, ROUND_TYPES } from './constants';

// Small display helpers shared across the vault, dashboard and company pages.

export function formatDate(date: string | null | undefined): string {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function daysSince(date: string | null | undefined): number {
  if (!date) return 0;
  const then = new Date(date).getTime();
  return Math.max(0, Math.floor((Date.now() - then) / 86_400_000));
}

export function relativeDays(date: string | null | undefined): string {
  const d = daysSince(date);
  if (d === 0) return 'today';
  if (d === 1) return 'yesterday';
  if (d < 30) return `${d} days ago`;
  if (d < 60) return 'a month ago';
  return `${Math.floor(d / 30)} months ago`;
}

export function roundTypeLabel(key: RoundType | string | null | undefined): string {
  if (!key) return 'Interview';
  return ROUND_TYPES.find((r) => r.key === key)?.label ?? titleCase(key);
}

export function questionTypeLabel(key: QuestionType | string | null | undefined): string {
  if (!key) return 'Question';
  return QUESTION_TYPES.find((q) => q.key === key)?.label ?? titleCase(key);
}

export function questionTypeColor(key: QuestionType | string | null | undefined): string {
  return QUESTION_TYPES.find((q) => q.key === key)?.color ?? '#94A3B8';
}

// A hex colour for a one to five self rating, matching the palette in
// tailwind.config.ts. Used by the star widgets and the rating pills.
export function ratingColor(rating: number | null | undefined): string {
  switch (rating) {
    case 5:
      return '#22C55E';
    case 4:
      return '#84CC16';
    case 3:
      return '#EAB308';
    case 2:
      return '#F97316';
    case 1:
      return '#EF4444';
    default:
      return '#94A3B8';
  }
}

export function difficultyLabel(d: Difficulty | null | undefined): string {
  if (!d) return 'Unrated';
  return titleCase(d);
}

export function outcomeLabel(o: Outcome | null | undefined): string {
  if (!o) return 'Not recorded';
  if (o === 'no_show') return 'No show';
  return titleCase(o);
}

export function outcomeColor(o: Outcome | null | undefined): string {
  switch (o) {
    case 'passed':
      return 'text-rating-5';
    case 'failed':
      return 'text-destructive';
    case 'pending':
      return 'text-timing';
    default:
      return 'text-muted';
  }
}

export function formatLabel(f: InterviewFormat | string | null | undefined): string {
  if (!f) return '—';
  return titleCase(f);
}

// Turns snake_case or lowercase into readable words. Used on tags and any enum
// value without an explicit label.
export function titleCase(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// A topic tag as it reads to a person: "dynamic_programming" -> "dynamic programming".
export function tagLabel(tag: string): string {
  return tag.replace(/_/g, ' ');
}
