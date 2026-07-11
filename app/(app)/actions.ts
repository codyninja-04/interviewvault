'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

// Server actions for the smaller mutations: onboarding, settings, and the little
// vault toggles. The heavier create flows (logging an interview, generating AI
// content) go through the API routes so the client can show progress.

async function requireUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  return { supabase, user };
}

function str(fd: FormData, key: string): string | null {
  const v = fd.get(key);
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t.length ? t : null;
}

export async function completeOnboarding(fd: FormData) {
  const { supabase, user } = await requireUser();

  const targetCompanies = (str(fd, 'target_companies') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const yearsRaw = str(fd, 'years_experience');

  await supabase
    .from('user_profiles')
    .update({
      display_name: str(fd, 'display_name'),
      current_role: str(fd, 'current_role'),
      years_experience: yearsRaw ? Number(yearsRaw) : null,
      primary_language: str(fd, 'primary_language') ?? 'python',
      target_companies: targetCompanies,
      onboarding_complete: true,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id);

  redirect('/dashboard');
}

export async function updateProfile(fd: FormData) {
  const { supabase, user } = await requireUser();

  const targetCompanies = (str(fd, 'target_companies') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const yearsRaw = str(fd, 'years_experience');

  await supabase
    .from('user_profiles')
    .update({
      display_name: str(fd, 'display_name'),
      current_role: str(fd, 'current_role'),
      years_experience: yearsRaw ? Number(yearsRaw) : null,
      primary_language: str(fd, 'primary_language') ?? 'python',
      target_companies: targetCompanies,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id);

  revalidatePath('/settings');
}

export async function markReviewed(questionId: string) {
  const { supabase, user } = await requireUser();

  const { data: current } = await supabase
    .from('interview_questions')
    .select('reviewed_count')
    .eq('id', questionId)
    .eq('user_id', user.id)
    .maybeSingle();

  await supabase
    .from('interview_questions')
    .update({
      needs_more_practice: false,
      reviewed_count: (current?.reviewed_count ?? 0) + 1,
      next_review_date: null,
    })
    .eq('id', questionId)
    .eq('user_id', user.id);

  revalidatePath('/vault');
  revalidatePath(`/vault/${questionId}`);
  revalidatePath('/dashboard');
}

export async function toggleNeedsPractice(questionId: string, needs: boolean) {
  const { supabase, user } = await requireUser();

  await supabase
    .from('interview_questions')
    .update({ needs_more_practice: needs })
    .eq('id', questionId)
    .eq('user_id', user.id);

  revalidatePath('/vault');
  revalidatePath(`/vault/${questionId}`);
}

export async function saveIdealAnswer(questionId: string, idealAnswer: string) {
  const { supabase, user } = await requireUser();

  // If Claude already wrote one, an edit makes it a blend of both.
  const { data: current } = await supabase
    .from('interview_questions')
    .select('ideal_answer_generated_by')
    .eq('id', questionId)
    .eq('user_id', user.id)
    .maybeSingle();

  const source =
    current?.ideal_answer_generated_by === 'claude' ? 'both' : 'user';

  await supabase
    .from('interview_questions')
    .update({ ideal_answer: idealAnswer, ideal_answer_generated_by: source })
    .eq('id', questionId)
    .eq('user_id', user.id);

  revalidatePath(`/vault/${questionId}`);
}

export async function deleteEntry(entryId: string) {
  const { supabase, user } = await requireUser();

  // Questions cascade with the entry via the foreign key.
  await supabase
    .from('interview_entries')
    .delete()
    .eq('id', entryId)
    .eq('user_id', user.id);

  await recomputeProfileStats(supabase, user.id);

  revalidatePath('/dashboard');
  revalidatePath('/vault');
  redirect('/dashboard');
}

// Keeps the cached counters on the profile honest after entries change. Cheap
// enough to run inline on the mutations that affect them.
export async function recomputeProfileStats(
  supabase: ReturnType<typeof createClient>,
  userId: string
) {
  const [{ count: interviews }, { data: questions }] = await Promise.all([
    supabase
      .from('interview_entries')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId),
    supabase
      .from('interview_questions')
      .select('self_performance_rating')
      .eq('user_id', userId),
  ]);

  const rated = (questions ?? []).filter((q) => q.self_performance_rating != null);
  const avg =
    rated.length > 0
      ? rated.reduce((s, q) => s + (q.self_performance_rating ?? 0), 0) / rated.length
      : null;

  await supabase
    .from('user_profiles')
    .update({
      total_interviews: interviews ?? 0,
      total_questions_logged: (questions ?? []).length,
      avg_self_rating: avg,
    })
    .eq('user_id', userId);
}
