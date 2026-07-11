import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generatePrepBrief } from '@/lib/claude/prep-brief';
import { patternsSummaryText, weakestTopics } from '@/lib/stats';
import type { InterviewQuestion } from '@/lib/types';

// POST /api/brief/generate
// The killer feature. Pulls every question the target company asked before, the
// user's documented weak spots, and the latest pattern summary, and has Claude
// write a specific five minute read for the night before.
export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_pro, current_role, years_experience, ai_generations_used_this_month')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!profile?.is_pro) {
    return NextResponse.json(
      { error: 'Prep briefs are a Pro feature. Upgrade to unlock them.' },
      { status: 403 }
    );
  }

  const body = (await request.json()) as {
    target_company: string;
    target_role: string;
    round_type: string;
    interview_date?: string | null;
  };

  if (!body.target_company?.trim() || !body.target_role?.trim()) {
    return NextResponse.json(
      { error: 'A target company and role are required.' },
      { status: 400 }
    );
  }

  // Everything the user has ever logged, used to compute weak topics and the
  // summary. Cheap for a single user's history.
  const { data: allQuestions } = await supabase
    .from('interview_questions')
    .select('*')
    .eq('user_id', user.id);

  const questions = (allQuestions ?? []) as InterviewQuestion[];

  // Questions to re-review: anything from this company, plus anything flagged for
  // practice, lowest self ratings first.
  const companyLower = body.target_company.trim().toLowerCase();
  const toReview = questions
    .filter(
      (q) =>
        q.company_name?.toLowerCase() === companyLower || q.needs_more_practice
    )
    .sort(
      (a, b) => (a.self_performance_rating ?? 5) - (b.self_performance_rating ?? 5)
    )
    .slice(0, 10);

  const weakTopics = weakestTopics(questions, 6).map((t) => t.topic);
  const summary = patternsSummaryText(questions);

  const userLevel = [
    profile.current_role,
    profile.years_experience != null ? `${profile.years_experience} yrs experience` : null,
  ]
    .filter(Boolean)
    .join(', ') || 'software engineer';

  let markdown = '';
  try {
    markdown = await generatePrepBrief({
      targetCompany: body.target_company.trim(),
      targetRole: body.target_role.trim(),
      roundType: body.round_type || 'technical',
      interviewDate: body.interview_date ?? null,
      weakTopics,
      questionsToReview: toReview,
      patternsSummary: summary,
      userLevel,
    });
  } catch {
    return NextResponse.json(
      { error: 'Claude could not write the brief just now. Please try again.' },
      { status: 502 }
    );
  }

  const { data: saved, error } = await supabase
    .from('prep_briefs')
    .insert({
      user_id: user.id,
      target_company: body.target_company.trim(),
      target_role: body.target_role.trim(),
      interview_date: body.interview_date || null,
      round_type: body.round_type || null,
      brief_markdown: markdown,
      questions_to_review: toReview.map((q) => q.id),
      focus_areas: weakTopics,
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

  return NextResponse.json({ brief: saved, reviewQuestions: toReview });
}
