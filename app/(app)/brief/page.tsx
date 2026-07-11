import Link from 'next/link';
import { getOrCreateProfile } from '@/lib/user-profile';
import { createClient } from '@/lib/supabase/server';
import BriefGenerator from '@/components/brief/BriefGenerator';
import { formatDate, roundTypeLabel } from '@/lib/format';
import type { PrepBrief } from '@/lib/types';

// The pre-interview brief page. The generator is the whole point; below it, the
// briefs already written so the user can pull one up again.
export default async function BriefPage() {
  const profile = await getOrCreateProfile();
  const supabase = createClient();

  const { data: past } = await supabase
    .from('prep_briefs')
    .select('id, target_company, target_role, round_type, interview_date, generated_at')
    .order('generated_at', { ascending: false })
    .limit(10);

  const briefs = (past ?? []) as Pick<
    PrepBrief,
    'id' | 'target_company' | 'target_role' | 'round_type' | 'interview_date' | 'generated_at'
  >[];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-ink">Pre-interview brief</h1>
        <p className="mt-1 text-muted">
          A five minute read for the night before, built from your own history.
        </p>
      </div>

      <BriefGenerator
        targetCompanies={profile?.target_companies ?? []}
        isPro={profile?.is_pro ?? false}
      />

      {briefs.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold text-ink">Earlier briefs</h2>
          <div className="space-y-2">
            {briefs.map((b) => (
              <Link
                key={b.id}
                href={`/brief/${b.id}`}
                className="block rounded-xl border border-border bg-surface p-4 transition hover:border-primary/40"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-ink">
                    {b.target_company} · {b.target_role}
                  </p>
                  <span className="text-xs text-muted">{formatDate(b.generated_at)}</span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {roundTypeLabel(b.round_type)}
                  {b.interview_date ? ` · interview ${formatDate(b.interview_date)}` : ''}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
