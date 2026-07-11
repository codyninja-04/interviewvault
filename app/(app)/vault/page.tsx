import { createClient } from '@/lib/supabase/server';
import VaultSearch from '@/components/vault/VaultSearch';
import type { InterviewQuestion } from '@/lib/types';

// The full question library. Server renders the most recent questions so there is
// no empty flash, then hands off to the client search surface.
export default async function VaultPage({
  searchParams,
}: {
  searchParams: { entry?: string };
}) {
  const supabase = createClient();

  const { data: questions } = await supabase
    .from('interview_questions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  const list = (questions ?? []) as InterviewQuestion[];
  const justSaved = Boolean(searchParams.entry);

  return (
    <div>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Question vault</h1>
          <p className="mt-1 text-muted">
            {list.length} question{list.length === 1 ? '' : 's'} logged. Search it
            the way you would search your own memory.
          </p>
        </div>
      </div>

      {justSaved && (
        <div className="mb-5 rounded-xl border border-strength/30 bg-strength/10 p-4 text-sm text-ink">
          Interview saved. Your questions are in the vault below.
        </div>
      )}

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="text-ink">Your vault is empty.</p>
          <p className="mt-1 text-sm text-muted">
            Log your first interview and every question you capture lands here.
          </p>
        </div>
      ) : (
        <VaultSearch initialQuestions={list} />
      )}
    </div>
  );
}
