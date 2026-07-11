import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateIdealAnswer } from '@/lib/claude/ideal-answer';
import type { QuestionType } from '@/lib/types';

// POST /api/ideal-answer
// Generates the ideal answer for a question. Called two ways: mid logging, with
// the raw question fields and no id yet (result returned for the client to save
// with the entry), or from the vault detail with a questionId, where the result
// is also persisted onto the row.
export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_pro, primary_language, years_experience, ai_generations_used_this_month')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!profile?.is_pro) {
    return NextResponse.json(
      { error: 'AI ideal answers are a Pro feature. Upgrade to unlock them.' },
      { status: 403 }
    );
  }

  const body = (await request.json()) as {
    questionId?: string;
    question_text: string;
    question_type?: QuestionType | null;
    topic_tags?: string[];
    difficulty?: string | null;
    company_name: string;
    my_answer?: string | null;
    time_taken_minutes?: number | null;
  };

  if (!body.question_text?.trim() || !body.company_name?.trim()) {
    return NextResponse.json(
      { error: 'A question and company are needed to generate an answer.' },
      { status: 400 }
    );
  }

  let result;
  try {
    result = await generateIdealAnswer(
      {
        question_text: body.question_text,
        question_type: body.question_type ?? null,
        topic_tags: body.topic_tags ?? [],
        difficulty: body.difficulty ?? null,
        company_name: body.company_name,
        my_answer: body.my_answer ?? null,
        time_taken_minutes: body.time_taken_minutes ?? null,
      },
      {
        primary_language: profile.primary_language ?? 'python',
        years_experience: profile.years_experience ?? null,
      }
    );
  } catch {
    return NextResponse.json(
      { error: 'Claude could not generate an answer just now. Please try again.' },
      { status: 502 }
    );
  }

  // If this maps to a saved question, persist the result onto the row.
  if (body.questionId) {
    await supabase
      .from('interview_questions')
      .update({
        ideal_answer: result.ideal_answer,
        ideal_answer_generated_by: 'claude',
        key_insight: result.key_insight || null,
        what_i_missed: result.what_i_missed,
        time_to_solve: result.time_to_solve || null,
      })
      .eq('id', body.questionId)
      .eq('user_id', user.id);
  }

  // Count the generation against the monthly usage figure, for the record.
  await supabase
    .from('user_profiles')
    .update({
      ai_generations_used_this_month: (profile.ai_generations_used_this_month ?? 0) + 1,
    })
    .eq('user_id', user.id);

  return NextResponse.json({ result });
}
