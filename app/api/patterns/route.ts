import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { analyzePatterns } from '@/lib/claude/pattern-analyzer';

// GET  /api/patterns   return the most recent cached analysis, if any
// POST /api/patterns   regenerate the analysis from the full history (Pro)
//
// The patterns page reads the cache on load and only spends a Claude call when
// the user asks for a refresh.

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const { data } = await supabase
    .from('pattern_analyses')
    .select('*')
    .order('generated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return NextResponse.json({ analysis: data ?? null });
}

export async function POST() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_pro, ai_generations_used_this_month')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!profile?.is_pro) {
    return NextResponse.json(
      { error: 'Pattern analysis is a Pro feature. Upgrade to unlock it.' },
      { status: 403 }
    );
  }

  const [{ data: questions }, { data: entries }] = await Promise.all([
    supabase
      .from('interview_questions')
      .select(
        'question_type, topic_tags, difficulty, self_performance_rating, got_hint, completed_fully, company_name, time_taken_minutes, key_insight'
      )
      .eq('user_id', user.id),
    supabase
      .from('interview_entries')
      .select('company_name, round_type, outcome, overall_self_rating')
      .eq('user_id', user.id),
  ]);

  if (!questions || questions.length < 3) {
    return NextResponse.json(
      { error: 'Log at least three questions before running a pattern analysis.' },
      { status: 400 }
    );
  }

  let result;
  try {
    result = await analyzePatterns(questions, entries ?? []);
  } catch {
    return NextResponse.json(
      { error: 'Claude could not run the analysis just now. Please try again.' },
      { status: 502 }
    );
  }

  const { data: saved, error } = await supabase
    .from('pattern_analyses')
    .insert({
      user_id: user.id,
      based_on_questions: questions.length,
      strong_topics: result.strong_topics,
      weak_topics: result.weak_topics,
      patterns: result.patterns,
      radar_data: result.radar_data,
      top_recommendation: result.top_recommendation,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await supabase
    .from('user_profiles')
    .update({
      ai_generations_used_this_month: (profile.ai_generations_used_this_month ?? 0) + 1,
    })
    .eq('user_id', user.id);

  return NextResponse.json({ analysis: saved });
}
