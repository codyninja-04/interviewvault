import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import EditEntryForm from '@/components/log/EditEntryForm';
import { questionTypeLabel } from '@/lib/format';
import type { InterviewEntry, InterviewQuestion } from '@/lib/types';

// Edit a past log. The interview level fields live in the form; the questions are
// listed with links out to their own detail pages, where each is edited on its
// own.
export default async function EditLogPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const { data: entry } = await supabase
    .from('interview_entries')
    .select('*')
    .eq('id', params.id)
    .maybeSingle();

  if (!entry) notFound();

  const { data: questions } = await supabase
    .from('interview_questions')
    .select('*')
    .eq('entry_id', params.id)
    .order('created_at', { ascending: true });

  return (
    <div>
      <div className="mb-6">
        <Link href="/vault" className="text-sm text-muted transition hover:text-ink">
          ← Back to vault
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-ink">Edit interview</h1>
      </div>

      <EditEntryForm entry={entry as InterviewEntry} />

      <div className="mt-8">
        <h2 className="mb-3 text-sm font-semibold text-ink">
          Questions in this interview
        </h2>
        <div className="space-y-2">
          {((questions ?? []) as InterviewQuestion[]).map((q) => (
            <Link
              key={q.id}
              href={`/vault/${q.id}`}
              className="block rounded-xl border border-border bg-surface p-4 transition hover:border-primary/40"
            >
              <p className="line-clamp-2 text-sm text-ink">{q.question_text}</p>
              <p className="mt-1 text-xs text-muted">
                {questionTypeLabel(q.question_type)} · edit on its own page →
              </p>
            </Link>
          ))}
          {(!questions || questions.length === 0) && (
            <p className="text-sm text-muted">No questions logged for this interview.</p>
          )}
        </div>
      </div>
    </div>
  );
}
