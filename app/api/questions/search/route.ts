import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GET /api/questions/search?q=...&type=...&sort=...
// Full text search over the user's own question history, with optional type
// filter and sort. RLS scopes everything to the caller.
export async function GET(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q')?.trim() ?? '';
  const type = searchParams.get('type');
  const sort = searchParams.get('sort') ?? 'recent';

  let query = supabase.from('interview_questions').select('*');

  if (q) {
    // websearch_to_tsquery handles a natural phrase gracefully, quotes and all.
    query = query.textSearch('search_vector', q, {
      type: 'websearch',
      config: 'english',
    });
  }
  if (type && type !== 'all') {
    query = query.eq('question_type', type);
  }

  if (sort === 'lowest') {
    query = query.order('self_performance_rating', { ascending: true, nullsFirst: false });
  } else if (sort === 'review') {
    query = query
      .eq('needs_more_practice', true)
      .order('next_review_date', { ascending: true, nullsFirst: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data, error } = await query.limit(100);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ questions: data });
}
