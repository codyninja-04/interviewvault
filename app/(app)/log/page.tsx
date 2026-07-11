import { getOrCreateProfile } from '@/lib/user-profile';
import { createClient } from '@/lib/supabase/server';
import InterviewLogForm from '@/components/log/InterviewLogForm';

// Fetches the small bits of history that make the form smart: the user's own past
// topic tags for suggestions, and the companies they have logged before for the
// company autocomplete.
export default async function LogPage() {
  const profile = await getOrCreateProfile();
  const supabase = createClient();

  const { data: questions } = await supabase
    .from('interview_questions')
    .select('topic_tags')
    .order('created_at', { ascending: false })
    .limit(200);

  const { data: entries } = await supabase
    .from('interview_entries')
    .select('company_name')
    .order('interview_date', { ascending: false })
    .limit(50);

  const tagCounts = new Map<string, number>();
  for (const q of questions ?? []) {
    for (const t of q.topic_tags ?? []) tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1);
  }
  const pastTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([t]) => t);

  const recentCompanies = Array.from(
    new Set((entries ?? []).map((e) => e.company_name).filter(Boolean))
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-ink">Log an interview</h1>
        <p className="mt-1 text-muted">
          Capture it while it is fresh. The honest version is the one that helps
          you later.
        </p>
      </div>
      <InterviewLogForm
        isPro={profile?.is_pro ?? false}
        pastTags={pastTags}
        recentCompanies={recentCompanies}
      />
    </div>
  );
}
