import type { InterviewEntry, InterviewQuestion, RadarPoint } from './types';
import { RADAR_TOPICS } from './constants';

// Local, deterministic aggregates over a user's history. These run without any
// Claude call so the dashboard and the patterns radar always have something to
// show, even before an AI analysis has been generated.

export interface VaultStats {
  totalQuestions: number;
  ratedQuestions: number;
  avgRating: number | null;
  needsReview: number;
  hintRate: number; // 0..100
  completionRate: number; // 0..100
}

export function computeVaultStats(questions: InterviewQuestion[]): VaultStats {
  const rated = questions.filter((q) => q.self_performance_rating != null);
  const avg =
    rated.length > 0
      ? rated.reduce((s, q) => s + (q.self_performance_rating ?? 0), 0) / rated.length
      : null;
  const hinted = questions.filter((q) => q.got_hint).length;
  const completed = questions.filter((q) => q.completed_fully).length;

  return {
    totalQuestions: questions.length,
    ratedQuestions: rated.length,
    avgRating: avg,
    needsReview: questions.filter((q) => q.needs_more_practice).length,
    hintRate: questions.length ? Math.round((hinted / questions.length) * 100) : 0,
    completionRate: questions.length ? Math.round((completed / questions.length) * 100) : 0,
  };
}

// The weakest topics by average self rating, only counting tags seen at least
// twice so a single bad question does not dominate. Drives the dashboard's "weak
// spots" strip and the fallback radar.
export interface TopicScore {
  topic: string;
  avgRating: number;
  count: number;
}

export function topicScores(questions: InterviewQuestion[]): TopicScore[] {
  const buckets = new Map<string, { sum: number; n: number }>();

  for (const q of questions) {
    if (q.self_performance_rating == null) continue;
    for (const tag of q.topic_tags ?? []) {
      const b = buckets.get(tag) ?? { sum: 0, n: 0 };
      b.sum += q.self_performance_rating;
      b.n += 1;
      buckets.set(tag, b);
    }
  }

  return Array.from(buckets.entries())
    .filter(([, b]) => b.n >= 2)
    .map(([topic, b]) => ({ topic, avgRating: b.sum / b.n, count: b.n }))
    .sort((a, b) => a.avgRating - b.avgRating);
}

export function weakestTopics(questions: InterviewQuestion[], limit = 5): TopicScore[] {
  return topicScores(questions).slice(0, limit);
}

// Maps question types onto the fixed radar axes so a locally computed shape is
// always available. Claude's analysis, when present, overrides this.
const TYPE_TO_AXIS: Record<string, (typeof RADAR_TOPICS)[number]> = {
  algorithm: 'Algorithms',
  data_structure: 'Data Structures',
  system_design: 'System Design',
  behavioral: 'Behavioral',
  sql: 'SQL',
  code_review: 'Code Quality',
  debugging: 'Code Quality',
  estimation: 'Problem Decomposition',
  domain_knowledge: 'Problem Decomposition',
};

export function localRadar(questions: InterviewQuestion[]): RadarPoint[] {
  const buckets = new Map<string, { sum: number; n: number }>();

  for (const q of questions) {
    if (q.self_performance_rating == null || !q.question_type) continue;
    const axis = TYPE_TO_AXIS[q.question_type];
    if (!axis) continue;
    const b = buckets.get(axis) ?? { sum: 0, n: 0 };
    b.sum += q.self_performance_rating;
    b.n += 1;
    buckets.set(axis, b);
  }

  return RADAR_TOPICS.map((topic) => {
    const b = buckets.get(topic);
    // Scale a 1..5 average onto 0..100. No data reads as a neutral 50.
    const score = b ? Math.round((b.sum / b.n / 5) * 100) : 50;
    return { topic, score, fullMark: 100 };
  });
}

// Outcome tally for the dashboard header.
export function outcomeCounts(entries: InterviewEntry[]) {
  const counts = { passed: 0, failed: 0, pending: 0, other: 0 };
  for (const e of entries) {
    if (e.outcome === 'passed') counts.passed += 1;
    else if (e.outcome === 'failed') counts.failed += 1;
    else if (e.outcome === 'pending') counts.pending += 1;
    else counts.other += 1;
  }
  return counts;
}

// A plain text summary of the local patterns, handed to Claude as grounding for
// the prep brief so it does not have to re-derive the obvious.
export function patternsSummaryText(questions: InterviewQuestion[]): string {
  const stats = computeVaultStats(questions);
  const weak = weakestTopics(questions, 5);
  const lines: string[] = [];

  lines.push(
    `${stats.totalQuestions} questions logged, average self rating ${
      stats.avgRating ? stats.avgRating.toFixed(1) : 'n/a'
    } out of 5.`
  );
  if (stats.hintRate > 0) lines.push(`Needed a hint on ${stats.hintRate}% of questions.`);
  if (weak.length) {
    lines.push(
      'Weakest topics by self rating: ' +
        weak
          .map((t) => `${t.topic.replace(/_/g, ' ')} (${t.avgRating.toFixed(1)}/5 over ${t.count})`)
          .join(', ') +
        '.'
    );
  }
  return lines.join(' ');
}
