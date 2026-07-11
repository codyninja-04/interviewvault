'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// A nav item that highlights when its section is active. Matches the start of the
// path so /vault/some-id still lights up the vault link.
export default function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm transition ${
        active
          ? 'bg-raised font-medium text-ink'
          : 'text-muted hover:bg-raised/60 hover:text-ink'
      }`}
    >
      {children}
    </Link>
  );
}
