import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { recomputeProfileStats } from '@/app/(app)/actions';
import { FREE_PLAN } from '@/lib/constants';

// GET  /api/entries        list the signed in user's interview sessions
// POST /api/entries        create a session together with its questions

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const { data, error } = await supabase
    .from('interview_entries')
    .select('*')
    .order('interview_date', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ entries: data });
}

interface QuestionInput {
  question_text: string;
  question_type?: string | null;
  topic_tags?: string[];
  difficulty?: string | null;
  my_answer?: string | null;
  self_performance_rating?: number | null;
  time_taken_minutes?: number | null;
  got_hint?: boolean;
  completed_fully?: boolean;
  ideal_answer?: string | null;
  ideal_answer_generated_by?: string | null;
  key_insight?: string | null;
  what_i_missed?: string | null;
  time_to_solve?: string | null;
  needs_more_practice?: boolean;
}

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const body = await request.json();
  const {
    company_name,
    role_title,
    interview_date,
    round_type,
    interviewer_role,
    duration_minutes,
    format,
    platform,
    outcome,
    overall_self_rating,
    what_went_well,
    what_went_badly,
    biggest_mistake,
    key_lesson,
    general_notes,
    questions = [],
  } = body as Record<string, unknown> & { questions?: QuestionInput[] };

  if (!company_name || !role_title || !interview_date) {
    return NextResponse.json(
      { error: 'Company, role and date are required.' },
      { status: 400 }
    );
  }

  // Free plan ceiling: three interviews, fifteen questions total.
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_pro')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!profile?.is_pro) {
    const [{ count: entryCount }, { count: questionCount }] = await Promise.all([
      supabase
        .from('interview_entries')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id),
      supabase
        .from('interview_questions')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id),
    ]);

    if ((entryCount ?? 0) >= FREE_PLAN.maxInterviews) {
      return NextResponse.json(
        { error: `The free plan holds ${FREE_PLAN.maxInterviews} interviews. Upgrade to Pro for unlimited logging.` },
        { status: 403 }
      );
    }
    const incoming = (questions ?? []).length;
    if ((questionCount ?? 0) + incoming > FREE_PLAN.maxQuestions) {
      return NextResponse.json(
        { error: `The free plan holds ${FREE_PLAN.maxQuestions} questions. Upgrade to Pro for unlimited logging.` },
        { status: 403 }
      );
    }
  }

  const { data: entry, error: entryError } = await supabase
    .from('interview_entries')
    .insert({
      user_id: user.id,
      company_name,
      role_title,
      interview_date,
      round_type: round_type || null,
      interviewer_role: interviewer_role || null,
      duration_minutes: duration_minutes ?? null,
      format: format || null,
      platform: platform || null,
      outcome: outcome || null,
      overall_self_rating: overall_self_rating ?? null,
      what_went_well: what_went_well || null,
      what_went_badly: what_went_badly || null,
      biggest_mistake: biggest_mistake || null,
      key_lesson: key_lesson || null,
      general_notes: general_notes || null,
    })
    .select('id')
    .single();

  if (entryError || !entry) {
    return NextResponse.json(
      { error: entryError?.message ?? 'Could not save the interview.' },
      { status: 500 }
    );
  }

  const cleanQuestions = (questions ?? []).filter((q) => q.question_text?.trim());
  if (cleanQuestions.length) {
    const rows = cleanQuestions.map((q) => ({
      entry_id: entry.id,
      user_id: user.id,
      company_name: company_name as string,
      question_text: q.question_text.trim(),
      question_type: q.question_type || null,
      topic_tags: q.topic_tags ?? [],
      difficulty: q.difficulty || null,
      my_answer: q.my_answer || null,
      self_performance_rating: q.self_performance_rating ?? null,
      time_taken_minutes: q.time_taken_minutes ?? null,
      got_hint: q.got_hint ?? false,
      completed_fully: q.completed_fully ?? true,
      ideal_answer: q.ideal_answer || null,
      ideal_answer_generated_by: q.ideal_answer ? q.ideal_answer_generated_by || 'claude' : null,
      key_insight: q.key_insight || null,
      what_i_missed: q.what_i_missed || null,
      time_to_solve: q.time_to_solve || null,
      needs_more_practice: q.needs_more_practice ?? false,
    }));

    const { error: qError } = await supabase.from('interview_questions').insert(rows);
    if (qError) {
      // The entry saved but the questions did not. Roll the entry back so the
      // user can retry cleanly rather than ending up with an empty session.
      await supabase.from('interview_entries').delete().eq('id', entry.id);
      return NextResponse.json({ error: qError.message }, { status: 500 });
    }
  }

  await recomputeProfileStats(supabase, user.id);

  return NextResponse.json({ id: entry.id });
}
