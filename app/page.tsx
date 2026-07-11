import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

// Public landing page. Anyone already signed in skips the pitch and goes straight
// to their vault.
export default async function LandingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect('/dashboard');

  return (
    <main className="min-h-screen bg-background text-ink">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <span className="text-lg font-semibold tracking-tight">
          Interview<span className="text-primary">Vault</span>
        </span>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/login" className="text-muted transition hover:text-ink">
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-primary px-4 py-2 font-medium text-white transition hover:opacity-90"
          >
            Get started
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 pb-16 pt-12 sm:pt-20">
        <p className="mb-4 inline-block rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">
          A personal knowledge base for real interviews
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Every interview you sit is data.{' '}
          <span className="text-primary">Stop throwing it away.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">
          Log what was actually asked, what you answered, and the ideal answer you
          should have given. Over time InterviewVault builds a private library of
          your real interview experiences, finds the patterns you keep getting
          wrong, and briefs you before the next one.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/signup"
            className="rounded-lg bg-primary px-6 py-3 font-medium text-white transition hover:opacity-90"
          >
            Start your vault
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-border px-6 py-3 font-medium text-ink transition hover:bg-surface"
          >
            I already have an account
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-6 pb-20 sm:grid-cols-3">
        {[
          {
            title: 'Log the real thing',
            body: 'Not practice problems. The actual questions a real company asked you, with what you said and how it went. A two step form that takes minutes.',
          },
          {
            title: 'See your patterns',
            body: 'Claude reads your whole history and tells you the truth. You lose DP problems after twenty minutes of pressure. You nail design but slip on API specifics.',
          },
          {
            title: 'Brief before the room',
            body: 'The night before Shopee, get a five minute read built from every question Shopee asked you and every weakness in the topics they like to test.',
          },
        ].map((card) => (
          <div key={card.title} className="rounded-2xl border border-border bg-surface p-6">
            <h3 className="mb-2 font-medium text-ink">{card.title}</h3>
            <p className="text-sm leading-relaxed text-muted">{card.body}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-5xl px-6 py-8 text-xs leading-relaxed text-muted">
          InterviewVault is a private personal tool. Your logged interviews are
          yours alone, never shared or pooled. AI generated answers and briefs are
          a study aid, not a guarantee of how any interview will go.
        </div>
      </footer>
    </main>
  );
}
