import type { PatternInsight } from '@/lib/types';

// One insight from Claude's analysis. The left border colour carries the type at
// a glance: red for a weakness, green for a strength, amber for timing, violet for
// a recurring theme. The evidence line is monospace so it reads as data.
const TYPE_META: Record<
  PatternInsight['type'],
  { border: string; label: string; labelColor: string }
> = {
  weakness: { border: 'border-l-weakness', label: 'Weakness', labelColor: 'text-weakness' },
  strength: { border: 'border-l-strength', label: 'Strength', labelColor: 'text-strength' },
  timing: { border: 'border-l-timing', label: 'Timing', labelColor: 'text-timing' },
  recurring: { border: 'border-l-recurring', label: 'Recurring', labelColor: 'text-recurring' },
  behavioral: { border: 'border-l-behavioral', label: 'Behavioural', labelColor: 'text-behavioral' },
};

export default function PatternInsightCard({ insight }: { insight: PatternInsight }) {
  const meta = TYPE_META[insight.type] ?? TYPE_META.recurring;

  return (
    <div className={`rounded-2xl border border-border border-l-4 ${meta.border} bg-surface p-5`}>
      <div className="mb-1.5 flex items-center gap-2">
        <span className={`text-[11px] font-semibold uppercase tracking-wide ${meta.labelColor}`}>
          {meta.label}
        </span>
      </div>
      <h3 className="text-base font-semibold text-ink">{insight.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{insight.description}</p>
      {insight.evidence && (
        <p className="mt-3 rounded-lg bg-background px-3 py-2 font-mono text-xs text-muted">
          {insight.evidence}
        </p>
      )}
      {insight.recommendation && (
        <p className="mt-3 text-sm text-ink">
          <span className="font-medium text-primary">Do this: </span>
          {insight.recommendation}
        </p>
      )}
    </div>
  );
}
