"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { appConfig } from "@/lib/config";
import { createOpenAiClient } from "@/lib/openai";
import {
  getProspect,
  manuallyEditableProspectStatuses,
  type ManuallyEditableProspectStatus
} from "@/lib/prospects";

const generatedEmailSchema = z.object({
  subject: z.string().min(1),
  body: z.string().min(1)
});

function getRequiredField(formData: FormData, field: string) {
  const value = String(formData.get(field) ?? "").trim();

  if (!value) {
    redirect(`/prospects/new?error=${encodeURIComponent(`${field} is required`)}`);
  }

  return value;
}

function getOptionalField(formData: FormData, field: string) {
  const value = String(formData.get(field) ?? "").trim();

  return value || null;
}

function removeLongDashes(value: string) {
  return value.replace(/[—–]/g, ",");
}

export async function createProspect(formData: FormData) {
  const { supabase, user } = await requireUser();
  const name = getRequiredField(formData, "Name");
  const company = getRequiredField(formData, "Company");
  const email = getRequiredField(formData, "Email").toLowerCase();
  const website = getOptionalField(formData, "Website");
  const notes = getOptionalField(formData, "Notes");

  const { data, error } = await supabase
    .from("prospects")
    .insert({
      user_id: user.id,
      name,
      company,
      email,
      website,
      notes
    })
    .select("id")
    .single();

  if (error) {
    const message =
      error.code === "23505"
        ? "A prospect with that email address already exists"
        : "Unable to create prospect";

    redirect(`/prospects/new?error=${encodeURIComponent(message)}`);
  }

  revalidatePath("/dashboard");
  revalidatePath("/prospects");
  redirect(`/prospects/${data.id}?created=true`);
}

export async function updateProspectStatus(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as ManuallyEditableProspectStatus;

  if (!id || !manuallyEditableProspectStatuses.includes(status)) {
    redirect("/prospects?error=Unable%20to%20update%20prospect");
  }

  const { data: updatedProspect, error } = await supabase
    .from("prospects")
    .update({ status })
    .eq("id", id)
    .eq("user_id", user.id)
    .in("status", manuallyEditableProspectStatuses)
    .select("id")
    .maybeSingle();

  if (error || !updatedProspect) {
    redirect(`/prospects/${id}?error=Unable%20to%20update%20prospect`);
  }

  revalidatePath("/dashboard");
  revalidatePath("/prospects");
  revalidatePath(`/prospects/${id}`);
  redirect(`/prospects/${id}?updated=true`);
}

export async function generateProspectEmail(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = String(formData.get("id") ?? "");

  if (!id) {
    redirect("/prospects?error=Unable%20to%20generate%20email");
  }

  const prospect = await getProspect(id);

  if (!prospect) {
    redirect("/prospects?error=Prospect%20not%20found");
  }

  const openai = createOpenAiClient();
  let email: z.infer<typeof generatedEmailSchema> | null = null;

  try {
    const response = await openai.responses.parse({
      model: appConfig.openAiModel,
      input: [
        {
          role: "system",
          content: [
            "Write a highly personalised first-touch business outreach email.",
            "Return a concise subject and plain-text body.",
            "Use natural UK English.",
            "Sound professional, friendly, thoughtful, and human.",
            "Do not sound pushy, salesy, automated, overexcited, or generic.",
            "Do not invent facts, achievements, relationships, or research.",
            "Use only the supplied prospect context.",
            "Avoid clichés, exaggerated compliments, and hard calls to action.",
            "Never use em dashes or en dashes. Use commas, colons, or full stops instead.",
            "End with a low-pressure invitation to reply if a conversation would be useful.",
            "Keep the body under 180 words."
          ].join(" ")
        },
        {
          role: "user",
          content: [
            `Name: ${prospect.name}`,
            `Company: ${prospect.company}`,
            `Email: ${prospect.email}`,
            `Website: ${prospect.website ?? "Not provided"}`,
            `Notes: ${prospect.notes ?? "No additional notes provided"}`
          ].join("\n")
        }
      ],
      text: {
        format: zodTextFormat(generatedEmailSchema, "outreach_email")
      }
    });

    email = response.output_parsed;
  } catch {
    redirect(`/prospects/${id}?error=Unable%20to%20generate%20email`);
  }

  if (!email) {
    redirect(`/prospects/${id}?error=Unable%20to%20generate%20email`);
  }

  const { error: emailError } = await supabase.from("generated_emails").insert({
    user_id: user.id,
    prospect_id: id,
    subject: removeLongDashes(email.subject),
    body: removeLongDashes(email.body)
  });

  if (emailError) {
    redirect(`/prospects/${id}?error=Unable%20to%20save%20generated%20email`);
  }

  const { error: prospectError } = await supabase
    .from("prospects")
    .update({ status: "drafted" })
    .eq("id", id)
    .eq("user_id", user.id);

  if (prospectError) {
    redirect(`/prospects/${id}?error=Email%20saved%20but%20status%20update%20failed`);
  }

  revalidatePath("/dashboard");
  revalidatePath("/prospects");
  revalidatePath(`/prospects/${id}`);
  redirect(`/prospects/${id}?generated=true`);
}
