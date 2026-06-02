import { redirect } from "next/navigation";
import { appConfig } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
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

  return {
    supabase,
    user
  };
}
