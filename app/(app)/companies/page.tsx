import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { formatDate, outcomeLabel, outcomeColor } from '@/lib/format';
import type { InterviewEntry, InterviewQuestion } from '@/lib/types';

// Interview history grouped by company. This is what turns a pile of logs into an
// asset: everything you know about how each company interviews, in one place.
export default async function CompaniesPage() {
  const supabase = createClient();

  const [{ data: entries }, { data: questions }] = await Promise.all([
    supabase
      .from('interview_entries')
      .select('*')
      .order('interview_date', { ascending: false }),
    supabase.from('interview_questions').select('id, company_name, self_performance_rating'),
  ]);

  const allEntries = (entries ?? []) as InterviewEntry[];
  const allQuestions = (questions ?? []) as Pick<
    InterviewQuestion,
    'id' | 'company_name' | 'self_performance_rating'
  >[];

  // Roll up per company.
  const companies = new Map<
    string,
    {
      name: string;
      interviews: number;
      questions: number;
      lastDate: string;
      passed: number;
      failed: number;
    }
  >();

  for (const e of allEntries) {
    const c = companies.get(e.company_name) ?? {
      name: e.company_name,
      interviews: 0,
      questions: 0,
      lastDate: e.interview_date,
      passed: 0,
      failed: 0,
    };
    c.interviews += 1;
    if (e.interview_date > c.lastDate) c.lastDate = e.interview_date;
    if (e.outcome === 'passed') c.passed += 1;
    if (e.outcome === 'failed') c.failed += 1;
    companies.set(e.company_name, c);
  }
  for (const q of allQuestions) {
    const c = companies.get(q.company_name);
    if (c) c.questions += 1;
  }

  const rows = Array.from(companies.values()).sort(
    (a, b) => b.lastDate.localeCompare(a.lastDate)
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-ink">Companies</h1>
        <p className="mt-1 text-muted">
          Everything you have logged, grouped by who asked it.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="text-ink">No companies yet.</p>
          <p className="mt-1 text-sm text-muted">
            Log an interview and the company shows up here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {rows.map((c) => (
            <Link
              key={c.name}
              href={`/companies/${encodeURIComponent(c.name)}`}
              className="rounded-2xl border border-border bg-surface p-5 transition hover:border-primary/40"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-ink">{c.name}</h2>
                <span className="text-xs text-muted">{formatDate(c.lastDate)}</span>
              </div>
              <p className="mt-2 text-sm text-muted">
                {c.interviews} interview{c.interviews === 1 ? '' : 's'} · {c.questions}{' '}
                question{c.questions === 1 ? '' : 's'}
              </p>
              <div className="mt-2 flex gap-3 text-xs">
                {c.passed > 0 && <span className={outcomeColor('passed')}>{outcomeLabel('passed')} {c.passed}</span>}
                {c.failed > 0 && <span className={outcomeColor('failed')}>{outcomeLabel('failed')} {c.failed}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
