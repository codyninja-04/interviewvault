import Link from 'next/link';
import SignOutButton from './SignOutButton';

// Slim top bar: a greeting, the plan badge, and the one call to action that
// matters, logging a new interview.
export default function Header({
  displayName,
  isPro,
}: {
  displayName: string | null;
  isPro: boolean;
}) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-3 sm:px-8">
      <div className="min-w-0">
        <p className="truncate text-sm text-muted">
          {displayName ? `Signed in as ${displayName}` : 'Your interview vault'}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span
          className={`hidden rounded-full border px-2.5 py-1 text-xs sm:inline-block ${
            isPro
              ? 'border-primary/40 bg-primary/10 text-primary'
              : 'border-border text-muted'
          }`}
        >
          {isPro ? 'Pro' : 'Free'}
        </span>
        <Link
          href="/log"
          className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-white transition hover:opacity-90"
        >
          Log interview
        </Link>
        <SignOutButton />
      </div>
    </header>
  );
}
