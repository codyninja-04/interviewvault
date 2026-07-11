import { createClient } from '@/lib/supabase/server';
import { FREE_PLAN } from '@/lib/constants';
import type { UserProfile } from '@/lib/types';

// Fetches the signed in user's profile row, creating a default one on first
// sight. Everything downstream can assume a profile exists. Returns null only
// when there is no authenticated user at all.
export async function getOrCreateProfile(): Promise<UserProfile | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: existing } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (existing) return rollOverUsage(existing as UserProfile);

  const { data: created } = await supabase
    .from('user_profiles')
    .insert({
      user_id: user.id,
      display_name: user.user_metadata?.full_name ?? null,
    })
    .select('*')
    .single();

  return (created as UserProfile) ?? null;
}

// The free tier's AI allowance renews on the first of each calendar month. If the
// stored period start is in an earlier month than today, reset the counter before
// anyone reads it.
async function rollOverUsage(profile: UserProfile): Promise<UserProfile> {
  const now = new Date();
  const periodStart = new Date(profile.usage_period_start);
  const sameMonth =
    periodStart.getUTCFullYear() === now.getUTCFullYear() &&
    periodStart.getUTCMonth() === now.getUTCMonth();

  if (sameMonth) return profile;

  const supabase = createClient();
  const firstOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    .toISOString()
    .slice(0, 10);

  const { data: updated } = await supabase
    .from('user_profiles')
    .update({ ai_generations_used_this_month: 0, usage_period_start: firstOfMonth })
    .eq('user_id', profile.user_id)
    .select('*')
    .single();

  return (updated as UserProfile) ?? { ...profile, ai_generations_used_this_month: 0 };
}

// Whether this profile is allowed to run another AI generation right now. Pro has
// no ceiling; free tier AI is gated off entirely, matching the pricing.
export function canUseAi(profile: UserProfile): boolean {
  if (profile.is_pro) return true;
  return profile.ai_generations_used_this_month < FREE_PLAN.monthlyAiGenerations;
}
