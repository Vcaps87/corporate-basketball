import { redirect } from "next/navigation";
import { ActionSubmitButton } from "@/components/action-submit-button";
import { signIn } from "./actions";
import { createClient } from "@/lib/supabase/server";
import { appConfig } from "@/lib/config";
import { BrandLogo } from "@/components/brand-logo";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  const params = await searchParams;

  if (user?.email?.toLowerCase() === appConfig.allowedEmail.toLowerCase()) {
    redirect("/dashboard");
  }

  return (
    <main className="brand-grid flex min-h-screen items-center justify-center bg-brandBlue px-4 py-10 sm:px-6 sm:py-12">
      <section className="w-full max-w-md rounded-[2rem] border-2 border-brandInk bg-brandCream p-6 shadow-[7px_7px_0_#3f120f] sm:p-8">
        <div className="mb-8">
          <BrandLogo className="mb-6 w-16 sm:w-20" priority />
          <p className="mb-3 text-xs font-black uppercase tracking-[0.24em] text-brandGreen">
            Private internal app
          </p>
          <h1 className="text-3xl font-black tracking-tight text-brandInk">
            Shoot Your Shot Wednesday
          </h1>
          <p className="mt-3 text-sm font-medium leading-6 text-brandInk/65">
            Sign in with the approved Supabase account. No registration is
            available.
          </p>
        </div>

        {params.error ? (
          <div className="mb-6 rounded-2xl border-2 border-brandInk bg-brandOrange px-4 py-3 text-sm font-semibold text-white">
            {params.error}
          </div>
        ) : null}

        <form action={signIn} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-bold text-brandInk"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={appConfig.allowedEmail}
              autoComplete="email"
              required
              className="mt-2 block w-full rounded-2xl border-2 border-brandInk bg-white/80 px-4 py-3 text-brandInk shadow-sm placeholder:text-brandInk/40 focus:border-brandOrange focus:ring-brandOrange"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-bold text-brandInk"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="mt-2 block w-full rounded-2xl border-2 border-brandInk bg-white/80 px-4 py-3 text-brandInk shadow-sm placeholder:text-brandInk/40 focus:border-brandOrange focus:ring-brandOrange"
            />
          </div>

          <ActionSubmitButton
            pendingLabel="Signing in..."
            pendingMessage="Checking your private workspace access."
            className="w-full rounded-2xl border-2 border-brandInk bg-brandYellow px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-brandInk shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandOrange hover:text-white focus:outline-none focus:ring-2 focus:ring-brandOrange focus:ring-offset-2"
          >
            Sign in
          </ActionSubmitButton>
        </form>
      </section>
    </main>
  );
}
