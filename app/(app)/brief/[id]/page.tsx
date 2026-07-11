import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import BriefOutput from '@/components/brief/BriefOutput';
import { formatDate, roundTypeLabel } from '@/lib/format';
import type { InterviewQuestion, PrepBrief } from '@/lib/types';

// A saved brief, reopened. Rehydrates the re-review questions from the ids stored
// on the brief so the inline cards still work.
export default async function SavedBriefPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const { data: brief } = await supabase
    .from('prep_briefs')
    .select('*')
    .eq('id', params.id)
    .maybeSingle();

  if (!brief) notFound();
  const b = brief as PrepBrief;

  let reviewQuestions: InterviewQuestion[] = [];
  if (b.questions_to_review?.length) {
    const { data } = await supabase
      .from('interview_questions')
      .select('*')
      .in('id', b.questions_to_review);
    reviewQuestions = (data ?? []) as InterviewQuestion[];
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/brief" className="text-sm text-muted transition hover:text-ink">
          ← Back to briefs
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-ink">
          {b.target_company} · {b.target_role}
        </h1>
        <p className="mt-1 text-muted">
          {roundTypeLabel(b.round_type)} · generated {formatDate(b.generated_at)}
        </p>
      </div>

      <BriefOutput markdown={b.brief_markdown} reviewQuestions={reviewQuestions} />
    </div>
  );
}
