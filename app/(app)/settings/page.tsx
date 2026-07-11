import { getOrCreateProfile } from '@/lib/user-profile';
import { updateProfile } from '@/app/(app)/actions';
import { LANGUAGE_OPTIONS, FREE_PLAN, PRO_PLAN } from '@/lib/constants';

const inputClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary';
const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted';

export default async function SettingsPage() {
  const profile = await getOrCreateProfile();
  if (!profile) return null;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-ink">Settings</h1>
        <p className="mt-1 text-muted">Your profile shapes every AI answer and brief.</p>
      </div>

      <form action={updateProfile} className="space-y-5">
        <div className="rounded-2xl border border-border bg-surface p-6">
          <h2 className="mb-4 font-medium text-ink">Profile</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Display name</label>
              <input name="display_name" defaultValue={profile.display_name ?? ''} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Current role</label>
              <input name="current_role" defaultValue={profile.current_role ?? ''} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Years of experience</label>
              <input
                name="years_experience"
                type="number"
                min={0}
                max={40}
                defaultValue={profile.years_experience ?? 0}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Primary language</label>
              <select name="primary_language" defaultValue={profile.primary_language} className={inputClass}>
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className={labelClass}>Target companies</label>
            <input
              name="target_companies"
              defaultValue={profile.target_companies.join(', ')}
              className={inputClass}
              placeholder="Grab, Shopee, GovTech"
            />
            <p className="mt-1 text-xs text-muted">Separate with commas. Used to prefill your prep briefs.</p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
          >
            Save changes
          </button>
        </div>
      </form>

      {/* Plan */}
      <div className="mt-8 rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-ink">Plan</h2>
          <span
            className={`rounded-full border px-2.5 py-1 text-xs ${
              profile.is_pro
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border text-muted'
            }`}
          >
            {profile.is_pro ? 'Pro' : 'Free'}
          </span>
        </div>
        {profile.is_pro ? (
          <p className="mt-2 text-sm text-muted">
            You are on Pro. Unlimited logging, AI ideal answers, pattern analysis
            and prep briefs are all yours.
          </p>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-sm font-medium text-ink">Free</p>
              <ul className="mt-2 space-y-1 text-sm text-muted">
                <li>Up to {FREE_PLAN.maxInterviews} interviews</li>
                <li>Up to {FREE_PLAN.maxQuestions} questions</li>
                <li>Full vault and search</li>
                <li>Local ability radar</li>
              </ul>
            </div>
            <div className="rounded-xl border border-primary/40 bg-primary/5 p-4">
              <p className="text-sm font-medium text-primary">Pro · ${PRO_PLAN.priceUsd}/month</p>
              <ul className="mt-2 space-y-1 text-sm text-ink">
                <li>Unlimited logging</li>
                <li>AI ideal answers</li>
                <li>Pattern analysis</li>
                <li>Pre-interview briefs</li>
              </ul>
              <p className="mt-3 text-xs text-muted">
                Billing is not wired up in this build. Flip is_pro on your profile
                row to try the Pro features.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
