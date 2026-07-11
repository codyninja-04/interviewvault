import { redirect } from 'next/navigation';
import { getOrCreateProfile } from '@/lib/user-profile';
import { completeOnboarding } from '@/app/(app)/actions';
import { LANGUAGE_OPTIONS } from '@/lib/constants';

// Sits outside the (app) group so it does not trip the layout's onboarding
// redirect. Guards auth itself and skips ahead if the user is already set up.
export default async function OnboardingPage() {
  const profile = await getOrCreateProfile();
  if (!profile) redirect('/login');
  if (profile.onboarding_complete) redirect('/dashboard');

  const inputClass =
    'w-full rounded-lg border border-border bg-surface px-3 py-2 text-ink outline-none focus:border-primary';
  const labelClass = 'mb-1 block text-sm text-muted';

  return (
    <main className="min-h-screen bg-background px-6 py-12 text-ink">
      <div className="mx-auto max-w-2xl">
        <p className="text-sm text-primary">Welcome to InterviewVault</p>
        <h1 className="mt-1 text-2xl font-semibold">Set up your vault</h1>
        <p className="mt-2 text-muted">
          A few quick details so your ideal answers, pattern analysis and briefs
          are built around your actual background. You can change all of this
          later.
        </p>

        <form action={completeOnboarding} className="mt-8 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="mb-4 font-medium">About you</h2>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Display name</label>
                <input
                  name="display_name"
                  required
                  className={inputClass}
                  placeholder="Your name"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Current role</label>
                  <input
                    name="current_role"
                    className={inputClass}
                    placeholder="Backend Engineer, Final year student..."
                  />
                </div>
                <div>
                  <label className={labelClass}>Years of experience</label>
                  <input
                    name="years_experience"
                    type="number"
                    min={0}
                    max={40}
                    defaultValue={0}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Primary language</label>
                <select name="primary_language" className={inputClass} defaultValue="python">
                  {LANGUAGE_OPTIONS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-muted">
                  Claude writes ideal code answers in this language.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="mb-4 font-medium">Your targets</h2>
            <div>
              <label className={labelClass}>Companies you are aiming at</label>
              <input
                name="target_companies"
                className={inputClass}
                placeholder="Grab, Shopee, GovTech, Stripe"
              />
              <p className="mt-1 text-xs text-muted">Separate with commas.</p>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-primary py-3 font-medium text-white transition hover:opacity-90"
          >
            Enter the vault
          </button>
        </form>
      </div>
    </main>
  );
}
