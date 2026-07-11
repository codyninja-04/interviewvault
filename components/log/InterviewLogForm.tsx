'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import QuestionLogger, { emptyQuestion, type QuestionDraft } from './QuestionLogger';
import PerformanceRating from './PerformanceRating';
import { ROUND_TYPES, FORMATS, OUTCOMES, PLATFORMS } from '@/lib/constants';

// The core action of the whole app: capturing an interview while it is fresh. Two
// steps keep it from feeling like a wall. Step one is the context, step two is
// the reflection and the questions, where the real value lives.

const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted';
const fieldClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary';

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function InterviewLogForm({
  isPro,
  pastTags,
  recentCompanies,
}: {
  isPro: boolean;
  pastTags: string[];
  recentCompanies: string[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step one, context
  const [companyName, setCompanyName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [interviewDate, setInterviewDate] = useState(today());
  const [roundType, setRoundType] = useState('technical_online');
  const [format, setFormat] = useState('video');
  const [duration, setDuration] = useState(60);
  const [platform, setPlatform] = useState('CoderPad');
  const [interviewerRole, setInterviewerRole] = useState('');

  // Step two, reflection
  const [overallRating, setOverallRating] = useState<number | null>(null);
  const [outcome, setOutcome] = useState('pending');
  const [wentWell, setWentWell] = useState('');
  const [wentBadly, setWentBadly] = useState('');
  const [biggestMistake, setBiggestMistake] = useState('');
  const [keyLesson, setKeyLesson] = useState('');
  const [generalNotes, setGeneralNotes] = useState('');

  const [questions, setQuestions] = useState<QuestionDraft[]>([emptyQuestion()]);

  function updateQuestion(key: string, next: QuestionDraft) {
    setQuestions((qs) => qs.map((q) => (q.key === key ? next : q)));
  }
  function removeQuestion(key: string) {
    setQuestions((qs) => qs.filter((q) => q.key !== key));
  }

  function goToStepTwo() {
    if (!companyName.trim() || !roleTitle.trim() || !interviewDate) {
      setError('Company, role and date are needed to continue.');
      return;
    }
    setError(null);
    setStep(2);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_name: companyName.trim(),
          role_title: roleTitle.trim(),
          interview_date: interviewDate,
          round_type: roundType,
          interviewer_role: interviewerRole.trim() || null,
          duration_minutes: duration,
          format,
          platform,
          outcome,
          overall_self_rating: overallRating,
          what_went_well: wentWell.trim() || null,
          what_went_badly: wentBadly.trim() || null,
          biggest_mistake: biggestMistake.trim() || null,
          key_lesson: keyLesson.trim() || null,
          general_notes: generalNotes.trim() || null,
          questions: questions
            .filter((q) => q.question_text.trim())
            .map((q) => ({
              question_text: q.question_text.trim(),
              question_type: q.question_type,
              topic_tags: q.topic_tags,
              difficulty: q.difficulty,
              my_answer: q.my_answer.trim() || null,
              self_performance_rating: q.self_performance_rating,
              time_taken_minutes: q.time_taken_minutes ? Number(q.time_taken_minutes) : null,
              got_hint: q.got_hint,
              completed_fully: q.completed_fully,
              needs_more_practice: q.needs_more_practice,
              ideal_answer: q.ideal_answer,
              ideal_answer_generated_by: q.ideal_answer ? 'claude' : null,
              key_insight: q.key_insight,
              what_i_missed: q.what_i_missed,
              time_to_solve: q.time_to_solve,
            })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Could not save the interview.');
        setSaving(false);
        return;
      }
      router.push(`/vault?entry=${data.id}`);
      router.refresh();
    } catch {
      setError('Something went wrong saving the interview. Try again.');
      setSaving(false);
    }
  }

  return (
    <div>
      {/* Step indicator */}
      <div className="mb-6 flex items-center gap-3 text-sm">
        <span className={step === 1 ? 'font-medium text-ink' : 'text-muted'}>
          1. Context
        </span>
        <span className="h-px w-8 bg-border" />
        <span className={step === 2 ? 'font-medium text-ink' : 'text-muted'}>
          2. What happened
        </span>
      </div>

      {step === 1 && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Company</label>
                <input
                  list="recent-companies"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className={fieldClass}
                  placeholder="Shopee"
                />
                <datalist id="recent-companies">
                  {recentCompanies.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className={labelClass}>Role</label>
                <input
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  className={fieldClass}
                  placeholder="Backend Engineer"
                />
              </div>
              <div>
                <label className={labelClass}>Date</label>
                <input
                  type="date"
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div>
                <label className={labelClass}>Interviewer role</label>
                <input
                  value={interviewerRole}
                  onChange={(e) => setInterviewerRole(e.target.value)}
                  className={fieldClass}
                  placeholder="Senior engineer, EM, HR..."
                />
              </div>
            </div>

            <div className="mt-4">
              <label className={labelClass}>Round type</label>
              <div className="flex flex-wrap gap-1.5">
                {ROUND_TYPES.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => setRoundType(r.key)}
                    className={`rounded-full px-3 py-1.5 text-xs transition ${
                      roundType === r.key
                        ? 'bg-primary text-white'
                        : 'border border-border text-muted hover:text-ink'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelClass}>Format</label>
                <select value={format} onChange={(e) => setFormat(e.target.value)} className={fieldClass}>
                  {FORMATS.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Platform</label>
                <select value={platform} onChange={(e) => setPlatform(e.target.value)} className={fieldClass}>
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Duration: {duration} min</label>
                <input
                  type="range"
                  min={15}
                  max={120}
                  step={5}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="mt-3 w-full accent-primary"
                />
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={goToStepTwo}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              Next: what happened
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <label className={labelClass}>Overall self rating</label>
                <PerformanceRating value={overallRating} onChange={setOverallRating} size="lg" />
              </div>
              <div>
                <label className={labelClass}>Outcome</label>
                <div className="flex flex-wrap gap-1.5">
                  {OUTCOMES.map((o) => (
                    <button
                      key={o.key}
                      type="button"
                      onClick={() => setOutcome(o.key)}
                      className={`rounded-full px-3 py-1.5 text-xs transition ${
                        outcome === o.key
                          ? 'bg-raised text-ink'
                          : 'border border-border text-muted hover:text-ink'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>What went well</label>
                <textarea value={wentWell} onChange={(e) => setWentWell(e.target.value)} rows={2} className={fieldClass} />
              </div>
              <div>
                <label className={labelClass}>What went badly</label>
                <textarea value={wentBadly} onChange={(e) => setWentBadly(e.target.value)} rows={2} className={fieldClass} />
              </div>
              <div>
                <label className={labelClass}>Biggest mistake</label>
                <textarea value={biggestMistake} onChange={(e) => setBiggestMistake(e.target.value)} rows={2} className={fieldClass} />
              </div>
              <div>
                <label className={labelClass}>The one lesson I will remember</label>
                <textarea value={keyLesson} onChange={(e) => setKeyLesson(e.target.value)} rows={2} className={fieldClass} />
              </div>
            </div>
            <div className="mt-4">
              <label className={labelClass}>General notes</label>
              <textarea value={generalNotes} onChange={(e) => setGeneralNotes(e.target.value)} rows={2} className={fieldClass} />
            </div>
          </div>

          {/* Questions */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Questions asked</h2>
              <span className="text-xs text-muted">{questions.length} logged</span>
            </div>
            <div className="space-y-4">
              {questions.map((q, i) => (
                <QuestionLogger
                  key={q.key}
                  index={i}
                  question={q}
                  companyName={companyName}
                  isPro={isPro}
                  pastTags={pastTags}
                  onChange={(next) => updateQuestion(q.key, next)}
                  onRemove={() => removeQuestion(q.key)}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setQuestions((qs) => [...qs, emptyQuestion()])}
              className="mt-4 w-full rounded-xl border border-dashed border-border py-3 text-sm text-muted transition hover:border-primary hover:text-ink"
            >
              + Add another question
            </button>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-lg border border-border px-5 py-2.5 text-sm text-muted transition hover:text-ink"
            >
              Back
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save interview log'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
