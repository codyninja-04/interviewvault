import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import QuestionCard from '@/components/vault/QuestionCard';
import { formatDate, roundTypeLabel, outcomeLabel, outcomeColor } from '@/lib/format';
import type { InterviewEntry, InterviewQuestion } from '@/lib/types';

// Everything from one company: the sessions attended, and every question they
// asked. The page you open the night before you interview there again.
export default async function CompanyPage({
  params,
}: {
  params: { name: string };
}) {
  const companyName = decodeURIComponent(params.name);
  const supabase = createClient();

  const [{ data: entries }, { data: questions }] = await Promise.all([
    supabase
      .from('interview_entries')
      .select('*')
      .eq('company_name', companyName)
      .order('interview_date', { ascending: false }),
    supabase
      .from('interview_questions')
      .select('*')
      .eq('company_name', companyName)
      .order('created_at', { ascending: false }),
  ]);

  const allEntries = (entries ?? []) as InterviewEntry[];
  const allQuestions = (questions ?? []) as InterviewQuestion[];

  return (
    <div>
      <div className="mb-6">
        <Link href="/companies" className="text-sm text-muted transition hover:text-ink">
          ← All companies
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-ink">{companyName}</h1>
        <p className="mt-1 text-muted">
          {allEntries.length} interview{allEntries.length === 1 ? '' : 's'} ·{' '}
          {allQuestions.length} question{allQuestions.length === 1 ? '' : 's'} logged
        </p>
      </div>

      {allEntries.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-sm font-semibold text-ink">Sessions</h2>
          <div className="space-y-2">
            {allEntries.map((e) => (
              <Link
                key={e.id}
                href={`/log/${e.id}`}
                className="block rounded-xl border border-border bg-surface p-4 transition hover:border-primary/40"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-ink">
                    {roundTypeLabel(e.round_type)} · {e.role_title}
                  </p>
                  <span className={`text-xs ${outcomeColor(e.outcome)}`}>
                    {outcomeLabel(e.outcome)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">{formatDate(e.interview_date)}</p>
                {e.key_lesson && (
                  <p className="mt-2 text-sm italic text-muted">“{e.key_lesson}”</p>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-sm font-semibold text-ink">Questions they asked</h2>
        {allQuestions.length === 0 ? (
          <p className="text-sm text-muted">No questions logged for this company yet.</p>
        ) : (
          <div className="space-y-3">
            {allQuestions.map((q) => (
              <QuestionCard key={q.id} question={q} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
