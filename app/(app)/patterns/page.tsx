import { getOrCreateProfile } from '@/lib/user-profile';
import { createClient } from '@/lib/supabase/server';
import PatternsView from '@/components/patterns/PatternsView';
import { localRadar } from '@/lib/stats';
import { formatDate } from '@/lib/format';
import type { InterviewEntry, InterviewQuestion, PatternAnalysis } from '@/lib/types';
import type { TrendPoint } from '@/components/patterns/TrendChart';

// Server side gathering: the latest cached analysis, all questions for the local
// radar fallback, and the entries that feed the self rating trend line.
export default async function PatternsPage() {
  const profile = await getOrCreateProfile();
  const supabase = createClient();

  const [{ data: analysis }, { data: questions }, { data: entries }] = await Promise.all([
    supabase
      .from('pattern_analyses')
      .select('*')
      .order('generated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from('interview_questions').select('*'),
    supabase
      .from('interview_entries')
      .select('interview_date, overall_self_rating')
      .order('interview_date', { ascending: true }),
  ]);

  const allQuestions = (questions ?? []) as InterviewQuestion[];

  const trend: TrendPoint[] = ((entries ?? []) as Pick<
    InterviewEntry,
    'interview_date' | 'overall_self_rating'
  >[])
    .filter((e) => e.overall_self_rating != null)
    .map((e) => ({
      label: formatDate(e.interview_date).replace(/,.*$/, ''),
      rating: e.overall_self_rating as number,
    }));

  return (
    <PatternsView
      initialAnalysis={(analysis as PatternAnalysis) ?? null}
      localRadar={localRadar(allQuestions)}
      trend={trend}
      questionCount={allQuestions.length}
      isPro={profile?.is_pro ?? false}
    />
  );
}
