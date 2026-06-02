import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { appConfig } from "@/lib/config";
import { BrandLogo } from "@/components/brand-logo";
import { SignOutButton } from "@/components/sign-out-button";

export default async function AppLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (user.email?.toLowerCase() !== appConfig.allowedEmail.toLowerCase()) {
    await supabase.auth.signOut();
    redirect("/login?error=This%20app%20is%20private");
  }

  return (
    <main className="brand-grid min-h-screen bg-brandBlue px-4 py-4 sm:px-8 sm:py-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex items-center justify-between gap-4 rounded-3xl border-2 border-brandInk bg-brandCream p-4 shadow-[5px_5px_0_#3f120f] sm:mb-8 sm:p-5">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <BrandLogo priority />
            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-brandOrange sm:text-sm sm:tracking-[0.24em]">
                Shoot Your Shot
              </p>
              <h1 className="mt-1 truncate text-lg font-black tracking-tight text-brandInk sm:text-2xl">
                Wednesday dashboard
              </h1>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden text-sm font-semibold text-brandInk/70 md:block">
              {user.email}
            </span>
            <SignOutButton />
          </div>
        </header>
        <nav className="mb-6 flex gap-2 sm:mb-8" aria-label="Main navigation">
          <Link
            href="/dashboard"
            className="rounded-full border-2 border-brandInk bg-brandYellow px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-brandInk shadow-[2px_2px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-white sm:text-sm"
          >
            Dashboard
          </Link>
          <Link
            href="/prospects"
            className="rounded-full border-2 border-brandInk bg-brandCream px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-brandInk shadow-[2px_2px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-white sm:text-sm"
          >
            Prospects
          </Link>
        </nav>
        {children}
      </div>
    </main>
  );
}
