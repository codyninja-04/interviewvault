import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrCreateProfile } from '@/lib/user-profile';
import { createClient } from '@/lib/supabase/server';
import IdealAnswerView from '@/components/vault/IdealAnswerView';
import {
  formatDate,
  difficultyLabel,
  questionTypeColor,
  questionTypeLabel,
  tagLabel,
} from '@/lib/format';
import type { InterviewQuestion } from '@/lib/types';

// One question, in full. The header carries the facts; IdealAnswerView carries
// everything interactive. Similar questions at the bottom let the user pull the
// thread across their own history.
export default async function QuestionDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const profile = await getOrCreateProfile();
  const supabase = createClient();

  const { data: question } = await supabase
    .from('interview_questions')
    .select('*')
    .eq('id', params.id)
    .maybeSingle();

  if (!question) notFound();
  const q = question as InterviewQuestion;

  // Similar questions: anything sharing a tag, newest first, this one excluded.
  const { data: similar } = q.topic_tags?.length
    ? await supabase
        .from('interview_questions')
        .select('id, question_text, self_performance_rating, company_name, topic_tags')
        .overlaps('topic_tags', q.topic_tags)
        .neq('id', q.id)
        .order('created_at', { ascending: false })
        .limit(4)
    : { data: [] as Pick<InterviewQuestion, 'id' | 'question_text' | 'self_performance_rating' | 'company_name' | 'topic_tags'>[] };

  return (
    <div>
      <div className="mb-6">
        <Link href="/vault" className="text-sm text-muted transition hover:text-ink">
          ← Back to vault
        </Link>
      </div>

      <div className="mb-6 rounded-2xl border border-border bg-surface p-6">
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium text-white"
            style={{ backgroundColor: questionTypeColor(q.question_type) }}
          >
            {questionTypeLabel(q.question_type)}
          </span>
          {q.difficulty && (
            <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted">
              {difficultyLabel(q.difficulty)}
            </span>
          )}
          {q.topic_tags?.map((t) => (
            <span key={t} className="rounded-full bg-raised px-2.5 py-0.5 text-[11px] text-muted">
              {tagLabel(t)}
            </span>
          ))}
        </div>

        <h1 className="text-xl font-semibold leading-relaxed text-ink">
          {q.question_text}
        </h1>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <Link
            href={`/companies/${encodeURIComponent(q.company_name)}`}
            className="transition hover:text-ink"
          >
            {q.company_name}
          </Link>
          <span>Logged {formatDate(q.created_at)}</span>
          {q.time_taken_minutes != null && <span>Took {q.time_taken_minutes} min</span>}
          {q.got_hint && <span className="text-timing">Needed a hint</span>}
          {!q.completed_fully && <span className="text-destructive">Did not finish</span>}
          <Link href={`/log/${q.entry_id}`} className="text-primary transition hover:underline">
            Edit interview
          </Link>
        </div>
      </div>

      <IdealAnswerView question={q} isPro={profile?.is_pro ?? false} />

      {similar && similar.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold text-ink">Similar questions</h2>
          <div className="space-y-2">
            {similar.map((s) => (
              <Link
                key={s.id}
                href={`/vault/${s.id}`}
                className="block rounded-xl border border-border bg-surface p-4 transition hover:border-primary/40"
              >
                <p className="line-clamp-1 text-sm text-ink">{s.question_text}</p>
                <p className="mt-1 text-xs text-muted">
                  {s.company_name}
                  {s.self_performance_rating ? ` · rated ${s.self_performance_rating}/5` : ''}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
