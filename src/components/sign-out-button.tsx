import { redirect } from "next/navigation";
import { ActionSubmitButton } from "@/components/action-submit-button";
import { createClient } from "@/lib/supabase/server";

async function signOut() {
  "use server";

  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export function SignOutButton() {
  return (
    <form action={signOut}>
      <ActionSubmitButton
        pendingLabel="Signing out..."
        className="rounded-full border-2 border-brandInk bg-brandYellow px-3 py-2 text-xs font-black uppercase tracking-[0.1em] text-brandInk shadow-[2px_2px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandOrange hover:text-white sm:px-4 sm:text-sm"
      >
        Sign out
      </ActionSubmitButton>
    </form>
  );
}
