"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { appConfig } from "@/lib/config";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/login?error=Email%20and%20password%20are%20required");
  }

  if (email !== appConfig.allowedEmail.toLowerCase()) {
    redirect("/login?error=This%20app%20is%20private");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error || !data.user) {
    redirect("/login?error=Invalid%20login%20details");
  }

  if (data.user.email?.toLowerCase() !== appConfig.allowedEmail.toLowerCase()) {
    await supabase.auth.signOut();
    redirect("/login?error=This%20app%20is%20private");
  }

  redirect("/dashboard");
}
