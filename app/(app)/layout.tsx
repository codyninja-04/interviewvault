import { redirect } from 'next/navigation';
import { getOrCreateProfile } from '@/lib/user-profile';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';

// The authenticated shell. Guards the session, pushes anyone who has not
// onboarded into onboarding, then frames every app page with the sidebar and a
// slim header.
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getOrCreateProfile();
  if (!profile) redirect('/login');
  if (!profile.onboarding_complete) redirect('/onboarding');

  return (
    <div className="min-h-screen bg-background text-ink lg:flex">
      <Sidebar isPro={profile.is_pro} />
      <div className="flex min-h-screen flex-1 flex-col lg:min-h-0">
        <Header displayName={profile.display_name} isPro={profile.is_pro} />
        <main className="flex-1 px-5 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
