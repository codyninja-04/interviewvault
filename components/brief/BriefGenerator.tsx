'use client';

import { useState } from 'react';
import BriefOutput from './BriefOutput';
import { ROUND_TYPES } from '@/lib/constants';
import type { InterviewQuestion, PrepBrief } from '@/lib/types';

// The form that turns your history into a brief. Prefills the target company from
// your saved targets when there is one. On generate it shows the result inline,
// no page hop, so it feels like the app just handed you the page you needed.

const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted';
const fieldClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary';

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function BriefGenerator({
  targetCompanies,
  isPro,
}: {
  targetCompanies: string[];
  isPro: boolean;
}) {
  const [company, setCompany] = useState(targetCompanies[0] ?? '');
  const [role, setRole] = useState('');
  const [roundType, setRoundType] = useState('technical_online');
  const [date, setDate] = useState(today());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [brief, setBrief] = useState<PrepBrief | null>(null);
  const [reviewQuestions, setReviewQuestions] = useState<InterviewQuestion[]>([]);

  async function generate() {
    if (!company.trim() || !role.trim()) {
      setError('Company and role are needed to build the brief.');
      return;
    }
    setLoading(true);
    setError(null);
    setBrief(null);
    try {
      const res = await fetch('/api/brief/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_company: company.trim(),
          target_role: role.trim(),
          round_type: roundType,
          interview_date: date || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Could not generate the brief.');
        return;
      }
      setBrief(data.brief);
      setReviewQuestions(data.reviewQuestions ?? []);
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Target company</label>
            <input
              list="target-companies"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className={fieldClass}
              placeholder="Shopee"
            />
            <datalist id="target-companies">
              {targetCompanies.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label className={labelClass}>Role</label>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={fieldClass}
              placeholder="Backend Engineer"
            />
          </div>
          <div>
            <label className={labelClass}>Round type</label>
            <select value={roundType} onChange={(e) => setRoundType(e.target.value)} className={fieldClass}>
              {ROUND_TYPES.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Interview date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={fieldClass} />
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-xs text-muted">
            {isPro
              ? 'Built from every question this company asked you and your documented weak spots.'
              : 'Prep briefs are a Pro feature.'}
          </p>
          <button
            type="button"
            onClick={generate}
            disabled={!isPro || loading}
            className="shrink-0 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Writing your brief…' : 'Generate my brief'}
          </button>
        </div>
      </div>

      {brief && (
        <BriefOutput markdown={brief.brief_markdown} reviewQuestions={reviewQuestions} />
      )}
    </div>
  );
}
