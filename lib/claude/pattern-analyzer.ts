import { anthropic, CLAUDE_MODEL } from './client';
import { extractJson } from './json';
import type { PatternInsight, RadarPoint } from '@/lib/types';

// Reads a user's whole logged history and surfaces the patterns that actually
// move outcomes: topics they keep rating low, question types that run long,
// rounds where they consistently slip. Evidence based, never vague.

export interface PatternAnalysisResult {
  patterns: PatternInsight[];
  strong_topics: string[];
  weak_topics: string[];
  radar_data: RadarPoint[];
  top_recommendation: string;
}

export async function analyzePatterns(
  questions: Array<{
    question_type: string | null;
    topic_tags: string[];
    difficulty: string | null;
    self_performance_rating: number | null;
    got_hint: boolean;
    completed_fully: boolean;
    company_name: string;
    time_taken_minutes: number | null;
    key_insight: string | null;
  }>,
  entries: Array<{
    company_name: string;
    round_type: string | null;
    outcome: string | null;
    overall_self_rating: number | null;
  }>
): Promise<PatternAnalysisResult> {
  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 1400,
    system: `You analyse software engineering interview performance data to surface actionable patterns. Be specific and evidence based, reference actual data points, not vague generalities.

Look for patterns like:
- Topics where self rating is consistently below 3 out of 5
- Question types that take too long, which signals an approach issue, not just difficulty
- Topics where hints were needed frequently
- Companies where outcomes differ, for example passed technical but failed behavioural
- Incomplete answers at certain difficulty levels
- Questions where the key insight is still missing after multiple encounters

Radar chart topics to always include: Algorithms, Data Structures, System Design, Behavioral, SQL, Code Quality, Problem Decomposition.

Score each radar axis 0 to 100, based on the average self performance rating scaled to 100, weighted toward recent questions. If there is no data for an axis, use 50 as a neutral midpoint.

Return valid JSON only, no prose around it:
{
  "patterns": [
    {
      "type": "weakness" | "strength" | "behavioral" | "timing" | "recurring",
      "title": string,
      "description": string (specific and evidence based),
      "evidence": string (actual data, for example "You rated yourself 2/5 on 6 of 8 DP questions"),
      "recommendation": string (concrete, specific action)
    }
  ],
  "strong_topics": string[],
  "weak_topics": string[],
  "radar_data": [{ "topic": string, "score": number, "fullMark": 100 }],
  "top_recommendation": string (the single most impactful thing to work on right now)
}`,
    messages: [
      {
        role: 'user',
        content: `Analyse ${questions.length} interview questions from ${entries.length} interview sessions.

Questions:
${JSON.stringify(
  questions.map((q) => ({
    type: q.question_type,
    tags: q.topic_tags,
    difficulty: q.difficulty,
    rating: q.self_performance_rating,
    hint: q.got_hint,
    complete: q.completed_fully,
    company: q.company_name,
    time: q.time_taken_minutes,
    has_insight: Boolean(q.key_insight),
  }))
)}

Interview outcomes:
${JSON.stringify(
  entries.map((e) => ({
    company: e.company_name,
    round: e.round_type,
    outcome: e.outcome,
    rating: e.overall_self_rating,
  }))
)}

Find the patterns.`,
      },
    ],
  });

  const raw = response.content[0]?.type === 'text' ? response.content[0].text : '{}';
  const parsed = extractJson<Partial<PatternAnalysisResult>>(raw);

  return {
    patterns: parsed.patterns ?? [],
    strong_topics: parsed.strong_topics ?? [],
    weak_topics: parsed.weak_topics ?? [],
    radar_data: parsed.radar_data ?? [],
    top_recommendation: parsed.top_recommendation ?? '',
  };
}
