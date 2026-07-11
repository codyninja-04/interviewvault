import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { recomputeProfileStats } from '@/app/(app)/actions';
import { FREE_PLAN } from '@/lib/constants';

// GET  /api/questions?entry=:id   questions for one entry, or all if no entry
// POST /api/questions             add a single question to an existing entry

export async function GET(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const entryId = searchParams.get('entry');

  let query = supabase
    .from('interview_questions')
    .select('*')
    .order('created_at', { ascending: false });

  if (entryId) query = query.eq('entry_id', entryId);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ questions: data });
}

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const body = (await request.json()) as Record<string, unknown>;
  const entryId = body.entry_id as string | undefined;
  const questionText = (body.question_text as string | undefined)?.trim();

  if (!entryId || !questionText) {
    return NextResponse.json(
      { error: 'entry_id and question_text are required.' },
      { status: 400 }
    );
  }

  // The question inherits the company from its parent entry, and RLS guarantees
  // the entry belongs to this user.
  const { data: entry } = await supabase
    .from('interview_entries')
    .select('company_name')
    .eq('id', entryId)
    .maybeSingle();

  if (!entry) return NextResponse.json({ error: 'Entry not found' }, { status: 404 });

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_pro')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!profile?.is_pro) {
    const { count } = await supabase
      .from('interview_questions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id);
    if ((count ?? 0) >= FREE_PLAN.maxQuestions) {
      return NextResponse.json(
        { error: `The free plan holds ${FREE_PLAN.maxQuestions} questions. Upgrade to Pro for unlimited logging.` },
        { status: 403 }
      );
    }
  }

  const { data: created, error } = await supabase
    .from('interview_questions')
    .insert({
      entry_id: entryId,
      user_id: user.id,
      company_name: entry.company_name,
      question_text: questionText,
      question_type: (body.question_type as string) || null,
      topic_tags: (body.topic_tags as string[]) ?? [],
      difficulty: (body.difficulty as string) || null,
      my_answer: (body.my_answer as string) || null,
      self_performance_rating: (body.self_performance_rating as number) ?? null,
      time_taken_minutes: (body.time_taken_minutes as number) ?? null,
      got_hint: (body.got_hint as boolean) ?? false,
      completed_fully: (body.completed_fully as boolean) ?? true,
      needs_more_practice: (body.needs_more_practice as boolean) ?? false,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recomputeProfileStats(supabase, user.id);
  return NextResponse.json({ question: created });
}
