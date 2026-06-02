"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { sendGmailMessage } from "@/lib/gmail";
import { getGeneratedEmail, getProspect } from "@/lib/prospects";
import {
  isApprovedForSending,
  isDailySendLimitError,
  isGeneratedEmailLocked
} from "@/lib/send-policy";
import { createAdminClient } from "@/lib/supabase/admin";

function getRequiredEmailField(
  formData: FormData,
  field: "subject" | "body",
  emailId: string
) {
  const value = String(formData.get(field) ?? "").trim();

  if (!value) {
    redirect(
      `/emails/${emailId}/review?error=${encodeURIComponent(`${field} is required`)}`
    );
  }

  return value;
}

export async function updateGeneratedEmail(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = String(formData.get("id") ?? "");

  if (!id) {
    redirect("/prospects?error=Unable%20to%20update%20email");
  }

  const email = await getGeneratedEmail(id);

  if (!email || isGeneratedEmailLocked(email.status)) {
    redirect(`/emails/${id}/review?error=Unable%20to%20update%20email`);
  }

  const subject = getRequiredEmailField(formData, "subject", id);
  const body = getRequiredEmailField(formData, "body", id);
  const { data: updatedEmail, error: emailError } = await supabase
    .from("generated_emails")
    .update({
      subject,
      body,
      status: "draft",
      approved_at: null
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .in("status", ["draft", "approved"])
    .select("id")
    .maybeSingle();

  if (emailError || !updatedEmail) {
    redirect(`/emails/${id}/review?error=Unable%20to%20update%20email`);
  }

  const { error: prospectError } = await supabase
    .from("prospects")
    .update({ status: "drafted" })
    .eq("id", email.prospect_id)
    .eq("user_id", user.id);

  if (prospectError) {
    redirect(`/emails/${id}/review?error=Email%20saved%20but%20status%20update%20failed`);
  }

  revalidatePath("/dashboard");
  revalidatePath("/prospects");
  revalidatePath(`/prospects/${email.prospect_id}`);
  revalidatePath(`/emails/${id}/review`);
  redirect(`/emails/${id}/review?saved=true`);
}

export async function approveGeneratedEmail(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = String(formData.get("id") ?? "");

  if (!id) {
    redirect("/prospects?error=Unable%20to%20approve%20email");
  }

  const email = await getGeneratedEmail(id);

  if (!email || isGeneratedEmailLocked(email.status)) {
    redirect(`/emails/${id}/review?error=Unable%20to%20approve%20email`);
  }

  const { data: approvedEmail, error: emailError } = await supabase
    .from("generated_emails")
    .update({
      status: "approved",
      approved_at: new Date().toISOString()
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .in("status", ["draft", "approved"])
    .select("id")
    .maybeSingle();

  if (emailError || !approvedEmail) {
    redirect(`/emails/${id}/review?error=Unable%20to%20approve%20email`);
  }

  const { error: prospectError } = await supabase
    .from("prospects")
    .update({ status: "approved" })
    .eq("id", email.prospect_id)
    .eq("user_id", user.id);

  if (prospectError) {
    redirect(`/emails/${id}/review?error=Email%20approved%20but%20status%20update%20failed`);
  }

  revalidatePath("/dashboard");
  revalidatePath("/prospects");
  revalidatePath(`/prospects/${email.prospect_id}`);
  revalidatePath(`/emails/${id}/review`);
  redirect(`/emails/${id}/review?approved=true`);
}

export async function sendApprovedEmail(formData: FormData) {
  const { user } = await requireUser();
  const id = String(formData.get("id") ?? "");

  if (!id) {
    redirect("/prospects?error=Unable%20to%20send%20email");
  }

  const email = await getGeneratedEmail(id);

  if (!email || !isApprovedForSending(email.status, email.approved_at)) {
    redirect(`/emails/${id}/review?error=Approve%20the%20email%20before%20sending`);
  }

  const prospect = await getProspect(email.prospect_id);

  if (!prospect) {
    redirect(`/emails/${id}/review?error=Prospect%20not%20found`);
  }

  const admin = createAdminClient();
  const { error: reservationError } = await admin.rpc("reserve_daily_send_slot", {
    p_generated_email_id: id,
    p_user_id: user.id
  });

  if (reservationError) {
    if (isDailySendLimitError(reservationError)) {
      redirect(`/emails/${id}/review?limit_reached=true`);
    }

    redirect(
      `/emails/${id}/review?error=This%20email%20is%20not%20approved%20or%20is%20already%20being%20sent`
    );
  }

  let gmailMessageId: string;

  try {
    gmailMessageId = await sendGmailMessage({
      body: email.body,
      subject: email.subject,
      to: prospect.email,
      userId: user.id
    });
  } catch {
    await admin.rpc("release_daily_send_slot", {
      p_generated_email_id: id,
      p_user_id: user.id
    });
    redirect(
      `/emails/${id}/review?error=Unable%20to%20send%20email%20with%20Gmail.%20Your%20send%20slot%20has%20been%20restored`
    );
  }

  const { error: finalizeError } = await admin.rpc("finalize_sent_email", {
    p_generated_email_id: id,
    p_gmail_message_id: gmailMessageId,
    p_user_id: user.id
  });

  if (finalizeError) {
    console.error("Unable to record Gmail send:", finalizeError.message);
    redirect(
      `/emails/${id}/review?error=Email%20sent%20but%20recording%20failed.%20Do%20not%20retry%20this%20email`
    );
  }

  revalidatePath("/dashboard");
  revalidatePath("/prospects");
  revalidatePath(`/prospects/${prospect.id}`);
  revalidatePath(`/emails/${id}/review`);
  redirect(`/emails/${id}/review?sent=true`);
}
