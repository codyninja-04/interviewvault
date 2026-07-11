import Link from 'next/link';
import NavLink from './NavLink';

// The primary navigation. Fixed rail on desktop, a horizontal scroll strip on
// small screens. The vault sections are grouped so the daily action, logging an
// interview, always sits front and centre.
const NAV = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/log', label: 'Log interview' },
  { href: '/vault', label: 'Question vault' },
  { href: '/companies', label: 'Companies' },
  { href: '/patterns', label: 'Patterns' },
  { href: '/brief', label: 'Prep brief' },
  { href: '/settings', label: 'Settings' },
];

export default function Sidebar({ isPro }: { isPro: boolean }) {
  return (
    <aside className="border-b border-border bg-surface lg:h-screen lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="flex items-center gap-2 px-5 py-5">
        <Link href="/dashboard" className="text-lg font-semibold tracking-tight">
          Interview<span className="text-primary">Vault</span>
        </Link>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-3">
        {NAV.map((item) => (
          <NavLink key={item.href} href={item.href}>
            {item.label}
          </NavLink>
        ))}
      </nav>
      {!isPro && (
        <div className="hidden px-4 lg:mt-4 lg:block">
          <div className="rounded-xl border border-border bg-background p-4">
            <p className="text-sm font-medium text-ink">On the free plan</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              AI ideal answers, pattern analysis and prep briefs unlock on Pro.
            </p>
            <Link
              href="/settings"
              className="mt-3 inline-block text-xs font-medium text-primary hover:underline"
            >
              See Pro
            </Link>
          </div>
        </div>
      )}
    </aside>
  );
}
