'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PerformanceRating from './PerformanceRating';
import { ROUND_TYPES, FORMATS, OUTCOMES, PLATFORMS } from '@/lib/constants';
import type { InterviewEntry } from '@/lib/types';

// Edits the interview level fields of a past log. Individual questions are edited
// from their own vault detail pages, so this stays focused on context and the
// reflection, the parts you often want to revise once the dust settles.

const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted';
const fieldClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary';

export default function EditEntryForm({ entry }: { entry: InterviewEntry }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    company_name: entry.company_name,
    role_title: entry.role_title,
    interview_date: entry.interview_date,
    round_type: entry.round_type ?? 'other',
    format: entry.format ?? 'video',
    platform: entry.platform ?? 'Other',
    interviewer_role: entry.interviewer_role ?? '',
    outcome: entry.outcome ?? 'pending',
    overall_self_rating: entry.overall_self_rating,
    what_went_well: entry.what_went_well ?? '',
    what_went_badly: entry.what_went_badly ?? '',
    biggest_mistake: entry.biggest_mistake ?? '',
    key_lesson: entry.key_lesson ?? '',
    general_notes: entry.general_notes ?? '',
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save() {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/entries/${entry.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? 'Could not save your changes.');
      setSaving(false);
      return;
    }
    router.push('/vault');
    router.refresh();
  }

  async function remove() {
    if (!confirm('Delete this interview and all of its questions? This cannot be undone.')) return;
    setDeleting(true);
    const res = await fetch(`/api/entries/${entry.id}`, { method: 'DELETE' });
    if (!res.ok) {
      setDeleting(false);
      setError('Could not delete this interview.');
      return;
    }
    router.push('/dashboard');
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Company</label>
            <input value={form.company_name} onChange={(e) => set('company_name', e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label className={labelClass}>Role</label>
            <input value={form.role_title} onChange={(e) => set('role_title', e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label className={labelClass}>Date</label>
            <input type="date" value={form.interview_date} onChange={(e) => set('interview_date', e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label className={labelClass}>Interviewer role</label>
            <input value={form.interviewer_role} onChange={(e) => set('interviewer_role', e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label className={labelClass}>Round type</label>
            <select value={form.round_type} onChange={(e) => set('round_type', e.target.value as typeof form.round_type)} className={fieldClass}>
              {ROUND_TYPES.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Outcome</label>
            <select value={form.outcome} onChange={(e) => set('outcome', e.target.value as typeof form.outcome)} className={fieldClass}>
              {OUTCOMES.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Format</label>
            <select value={form.format} onChange={(e) => set('format', e.target.value as typeof form.format)} className={fieldClass}>
              {FORMATS.map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Platform</label>
            <select value={form.platform} onChange={(e) => set('platform', e.target.value)} className={fieldClass}>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4">
          <label className={labelClass}>Overall self rating</label>
          <PerformanceRating value={form.overall_self_rating} onChange={(v) => set('overall_self_rating', v)} size="lg" />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>What went well</label>
            <textarea value={form.what_went_well} onChange={(e) => set('what_went_well', e.target.value)} rows={2} className={fieldClass} />
          </div>
          <div>
            <label className={labelClass}>What went badly</label>
            <textarea value={form.what_went_badly} onChange={(e) => set('what_went_badly', e.target.value)} rows={2} className={fieldClass} />
          </div>
          <div>
            <label className={labelClass}>Biggest mistake</label>
            <textarea value={form.biggest_mistake} onChange={(e) => set('biggest_mistake', e.target.value)} rows={2} className={fieldClass} />
          </div>
          <div>
            <label className={labelClass}>The one lesson</label>
            <textarea value={form.key_lesson} onChange={(e) => set('key_lesson', e.target.value)} rows={2} className={fieldClass} />
          </div>
        </div>
        <div className="mt-4">
          <label className={labelClass}>General notes</label>
          <textarea value={form.general_notes} onChange={(e) => set('general_notes', e.target.value)} rows={2} className={fieldClass} />
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={remove}
          disabled={deleting}
          className="rounded-lg border border-destructive/40 px-4 py-2.5 text-sm text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
        >
          {deleting ? 'Deleting…' : 'Delete interview'}
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  );
}
