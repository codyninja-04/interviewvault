'use client';

import { useState } from 'react';
import WeaknessRadar from './WeaknessRadar';
import TrendChart, { type TrendPoint } from './TrendChart';
import PatternInsightCard from './PatternInsightCard';
import { relativeDays, tagLabel } from '@/lib/format';
import type { PatternAnalysis, RadarPoint } from '@/lib/types';

// Ties the patterns page together. Reads whatever analysis is cached, always has
// a locally computed radar to fall back on, and spends a Claude call only when the
// user presses refresh.
export default function PatternsView({
  initialAnalysis,
  localRadar,
  trend,
  questionCount,
  isPro,
}: {
  initialAnalysis: PatternAnalysis | null;
  localRadar: RadarPoint[];
  trend: TrendPoint[];
  questionCount: number;
  isPro: boolean;
}) {
  const [analysis, setAnalysis] = useState(initialAnalysis);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const radar =
    analysis?.radar_data && analysis.radar_data.length > 0
      ? analysis.radar_data
      : localRadar;

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/patterns', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Could not run the analysis.');
        return;
      }
      setAnalysis(data.analysis);
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  const canAnalyse = questionCount >= 3;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Patterns</h1>
          <p className="mt-1 text-muted">
            {analysis
              ? `Based on ${analysis.based_on_questions ?? questionCount} questions · updated ${relativeDays(analysis.generated_at)}`
              : `Based on ${questionCount} question${questionCount === 1 ? '' : 's'} so far`}
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={!isPro || loading || !canAnalyse}
          className="rounded-lg border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition hover:bg-primary/20 disabled:opacity-50"
          title={
            !isPro
              ? 'Pattern analysis is a Pro feature'
              : !canAnalyse
                ? 'Log at least three questions first'
                : undefined
          }
        >
          {loading ? 'Analysing…' : analysis ? 'Refresh analysis' : 'Run analysis'}
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
      {!isPro && (
        <p className="mb-5 rounded-xl border border-border bg-surface p-4 text-sm text-muted">
          The radar below is computed from your ratings. Claude&apos;s written
          pattern analysis, the part that tells you exactly what to fix, is a Pro
          feature.
        </p>
      )}

      {/* Radar + trend */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="mb-2 text-sm font-semibold text-ink">Ability radar</h2>
          <WeaknessRadar data={radar} />
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="mb-2 text-sm font-semibold text-ink">Self rating over time</h2>
          {trend.length >= 2 ? (
            <TrendChart data={trend} />
          ) : (
            <p className="flex h-56 items-center justify-center text-center text-sm text-muted">
              Log a couple more interviews to see your trend.
            </p>
          )}
        </div>
      </div>

      {/* Strong and weak topic chips */}
      {analysis && (analysis.strong_topics?.length || analysis.weak_topics?.length) ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-strength">
              Strong topics
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(analysis.strong_topics ?? []).map((t) => (
                <span key={t} className="rounded-full bg-strength/15 px-2.5 py-1 text-xs text-strength">
                  {tagLabel(t)}
                </span>
              ))}
              {(analysis.strong_topics ?? []).length === 0 && (
                <span className="text-xs text-muted">None called out yet.</span>
              )}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-weakness">
              Weak topics
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(analysis.weak_topics ?? []).map((t) => (
                <span key={t} className="rounded-full bg-weakness/15 px-2.5 py-1 text-xs text-weakness">
                  {tagLabel(t)}
                </span>
              ))}
              {(analysis.weak_topics ?? []).length === 0 && (
                <span className="text-xs text-muted">None called out yet.</span>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Insight cards */}
      {analysis?.patterns && analysis.patterns.length > 0 && (
        <div className="mt-6 space-y-3">
          <h2 className="text-sm font-semibold text-ink">What the data says</h2>
          {analysis.patterns.map((p, i) => (
            <PatternInsightCard key={i} insight={p} />
          ))}
        </div>
      )}

      {/* Top recommendation */}
      {analysis?.top_recommendation && (
        <div className="mt-6 rounded-2xl border border-primary/40 bg-primary/10 p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            Your biggest lever right now
          </p>
          <p className="mt-2 text-lg font-medium leading-relaxed text-ink">
            {analysis.top_recommendation}
          </p>
        </div>
      )}

      {!analysis && (
        <p className="mt-6 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
          {canAnalyse
            ? 'Run the analysis to have Claude read your whole history and tell you what to work on.'
            : 'Log at least three questions and the pattern analysis unlocks.'}
        </p>
      )}
    </div>
  );
}
