import Link from 'next/link';
import { getOrCreateProfile } from '@/lib/user-profile';
import { createClient } from '@/lib/supabase/server';
import QuestionCard from '@/components/vault/QuestionCard';
import { computeVaultStats, weakestTopics, outcomeCounts } from '@/lib/stats';
import { formatDate, roundTypeLabel, outcomeLabel, outcomeColor, tagLabel } from '@/lib/format';
import type { InterviewEntry, InterviewQuestion } from '@/lib/types';

// The overview. Answers the two questions someone opens the app with: how am I
// doing, and what should I be looking at right now. Everything here is computed
// locally so it is instant and free.
export default async function DashboardPage() {
  const profile = await getOrCreateProfile();
  const supabase = createClient();

  const [{ data: entries }, { data: questions }] = await Promise.all([
    supabase
      .from('interview_entries')
      .select('*')
      .order('interview_date', { ascending: false })
      .limit(5),
    supabase.from('interview_questions').select('*'),
  ]);

  const allEntries = (entries ?? []) as InterviewEntry[];
  const allQuestions = (questions ?? []) as InterviewQuestion[];
  const stats = computeVaultStats(allQuestions);
  const weak = weakestTopics(allQuestions, 5);
  const outcomes = outcomeCounts(allEntries);
  const needsReview = allQuestions
    .filter((q) => q.needs_more_practice)
    .slice(0, 3);

  const firstName = profile?.display_name?.split(' ')[0] ?? 'there';
  const empty = allQuestions.length === 0 && allEntries.length === 0;

  const tiles = [
    { label: 'Interviews', value: profile?.total_interviews ?? allEntries.length },
    { label: 'Questions', value: stats.totalQuestions },
    {
      label: 'Avg self rating',
      value: stats.avgRating ? `${stats.avgRating.toFixed(1)}` : '—',
    },
    { label: 'Needing review', value: stats.needsReview },
  ];

  return (
    <div>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Welcome back, {firstName}</h1>
          <p className="mt-1 text-muted">
            {empty
              ? 'Your vault is empty. Log your first interview to get started.'
              : 'Here is where you stand and what to look at next.'}
          </p>
        </div>
        <Link
          href="/log"
          className="hidden rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 sm:inline-block"
        >
          Log interview
        </Link>
      </div>

      {empty ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="text-ink">Every interview you sit is data worth keeping.</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            Log what was asked, what you said, and the ideal answer. Over a handful
            of interviews the patterns start to show, and the prep brief writes
            itself.
          </p>
          <Link
            href="/log"
            className="mt-5 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
          >
            Log your first interview
          </Link>
        </div>
      ) : (
        <>
          {/* Stat tiles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {tiles.map((t) => (
              <div key={t.label} className="rounded-2xl border border-border bg-surface p-4">
                <p className="text-xs uppercase tracking-wide text-muted">{t.label}</p>
                <p className="mt-1 text-2xl font-semibold tabular text-ink">{t.value}</p>
              </div>
            ))}
          </div>

          {/* Outcomes strip */}
          <div className="mt-3 flex flex-wrap gap-4 rounded-2xl border border-border bg-surface p-4 text-sm">
            <span className="text-rating-5">Passed {outcomes.passed}</span>
            <span className="text-destructive">Failed {outcomes.failed}</span>
            <span className="text-timing">Pending {outcomes.pending}</span>
            <span className="text-muted">Other {outcomes.other}</span>
            <span className="ml-auto text-muted">
              Hint rate {stats.hintRate}% · Completion {stats.completionRate}%
            </span>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {/* Weak spots */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">Your weak spots</h2>
                <Link href="/patterns" className="text-xs text-primary hover:underline">
                  Full analysis →
                </Link>
              </div>
              {weak.length === 0 ? (
                <p className="rounded-2xl border border-border bg-surface p-5 text-sm text-muted">
                  Not enough rated questions yet to call out weak topics. Keep
                  logging.
                </p>
              ) : (
                <div className="space-y-2">
                  {weak.map((t) => (
                    <div
                      key={t.topic}
                      className="flex items-center justify-between rounded-xl border border-border bg-surface p-4"
                    >
                      <div>
                        <p className="text-sm font-medium text-ink">{tagLabel(t.topic)}</p>
                        <p className="text-xs text-muted">{t.count} questions</p>
                      </div>
                      <span
                        className="rounded-full px-2.5 py-1 text-xs font-medium"
                        style={{
                          color: t.avgRating < 2.5 ? '#EF4444' : t.avgRating < 3.5 ? '#EAB308' : '#84CC16',
                        }}
                      >
                        {t.avgRating.toFixed(1)}/5
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recent interviews */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">Recent interviews</h2>
                <Link href="/companies" className="text-xs text-primary hover:underline">
                  By company →
                </Link>
              </div>
              <div className="space-y-2">
                {allEntries.map((e) => (
                  <Link
                    key={e.id}
                    href={`/log/${e.id}`}
                    className="block rounded-xl border border-border bg-surface p-4 transition hover:border-primary/40"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-ink">{e.company_name}</p>
                      <span className={`text-xs ${outcomeColor(e.outcome)}`}>
                        {outcomeLabel(e.outcome)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {roundTypeLabel(e.round_type)} · {e.role_title} · {formatDate(e.interview_date)}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          </div>

          {/* Needs review */}
          {needsReview.length > 0 && (
            <section className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">Flagged for review</h2>
              </div>
              <div className="space-y-3">
                {needsReview.map((q) => (
                  <QuestionCard key={q.id} question={q} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
