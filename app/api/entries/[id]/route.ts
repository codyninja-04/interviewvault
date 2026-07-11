import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { recomputeProfileStats } from '@/app/(app)/actions';

// GET    /api/entries/:id   one session with its questions
// PATCH  /api/entries/:id   edit the session fields
// DELETE /api/entries/:id   remove the session (questions cascade)

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const { data: entry, error } = await supabase
    .from('interview_entries')
    .select('*')
    .eq('id', params.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!entry) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const { data: questions } = await supabase
    .from('interview_questions')
    .select('*')
    .eq('entry_id', params.id)
    .order('created_at', { ascending: true });

  return NextResponse.json({ entry: { ...entry, questions: questions ?? [] } });
}

const EDITABLE = [
  'company_name',
  'role_title',
  'interview_date',
  'round_type',
  'interviewer_role',
  'duration_minutes',
  'format',
  'platform',
  'outcome',
  'overall_self_rating',
  'what_went_well',
  'what_went_badly',
  'biggest_mistake',
  'key_lesson',
  'general_notes',
] as const;

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const body = (await request.json()) as Record<string, unknown>;
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  for (const key of EDITABLE) {
    if (key in body) patch[key] = body[key];
  }

  const { error } = await supabase
    .from('interview_entries')
    .update(patch)
    .eq('id', params.id)
    .eq('user_id', user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const { error } = await supabase
    .from('interview_entries')
    .delete()
    .eq('id', params.id)
    .eq('user_id', user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recomputeProfileStats(supabase, user.id);
  return NextResponse.json({ ok: true });
}
