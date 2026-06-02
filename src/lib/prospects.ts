import { requireUser } from "@/lib/auth";
import {
  getLondonSendDate,
  getRemainingSends,
  hasReachedDailySendLimit,
  type GeneratedEmailStatus
} from "@/lib/send-policy";

export const prospectStatuses = ["new", "drafted", "approved", "sent"] as const;
export const manuallyEditableProspectStatuses = ["new", "drafted"] as const;

export type ProspectStatus = (typeof prospectStatuses)[number];
export type ManuallyEditableProspectStatus =
  (typeof manuallyEditableProspectStatuses)[number];

export function isManuallyEditableProspectStatus(
  status: ProspectStatus
): status is ManuallyEditableProspectStatus {
  return (manuallyEditableProspectStatuses as readonly ProspectStatus[]).includes(status);
}

export type Prospect = {
  id: string;
  name: string;
  company: string;
  email: string;
  website: string | null;
  notes: string | null;
  status: ProspectStatus;
  created_at: string;
  updated_at: string;
};

export type GeneratedEmail = {
  id: string;
  prospect_id: string;
  subject: string;
  body: string;
  status: GeneratedEmailStatus;
  approved_at: string | null;
  created_at: string;
};

export type SentEmail = {
  id: string;
  prospect_id: string;
  recipient_email: string;
  subject: string;
  sent_at: string;
};

export async function getProspects() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("prospects")
    .select("id, name, company, email, website, notes, status, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load prospects: ${error.message}`);
  }

  return (data ?? []) as Prospect[];
}

export async function getProspect(id: string) {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("prospects")
    .select("id, name, company, email, website, notes, status, created_at, updated_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load prospect: ${error.message}`);
  }

  return data as Prospect | null;
}

export async function getLatestGeneratedEmail(prospectId: string) {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("generated_emails")
    .select("id, prospect_id, subject, body, status, approved_at, created_at")
    .eq("prospect_id", prospectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load generated email: ${error.message}`);
  }

  return data as GeneratedEmail | null;
}

export async function getGeneratedEmail(id: string) {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("generated_emails")
    .select("id, prospect_id, subject, body, status, approved_at, created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load generated email: ${error.message}`);
  }

  return data as GeneratedEmail | null;
}

export async function getDashboardStats() {
  const { supabase } = await requireUser();
  const sendDate = getLondonSendDate();

  const [prospectResult, sendsResult] = await Promise.all([
    supabase.from("prospects").select("*", { count: "exact", head: true }),
    supabase
      .from("daily_send_counts")
      .select("send_count")
      .eq("send_date", sendDate)
      .maybeSingle()
  ]);

  if (prospectResult.error) {
    throw new Error(`Unable to count prospects: ${prospectResult.error.message}`);
  }

  if (sendsResult.error) {
    throw new Error(`Unable to load today's sends: ${sendsResult.error.message}`);
  }

  const todaysSends = sendsResult.data?.send_count ?? 0;

  return {
    todaysSends,
    remainingSends: getRemainingSends(todaysSends),
    totalProspects: prospectResult.count ?? 0
  };
}

export async function getDailySendStatus() {
  const { supabase } = await requireUser();
  const sendDate = getLondonSendDate();
  const { data, error } = await supabase
    .from("daily_send_counts")
    .select("send_count")
    .eq("send_date", sendDate)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load today's send count: ${error.message}`);
  }

  const todaysSends = data?.send_count ?? 0;

  return {
    limitReached: hasReachedDailySendLimit(todaysSends),
    remainingSends: getRemainingSends(todaysSends),
    todaysSends
  };
}

export async function getRecentSentEmails() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("sent_emails")
    .select("id, prospect_id, recipient_email, subject, sent_at")
    .order("sent_at", { ascending: false })
    .limit(5);

  if (error) {
    throw new Error(`Unable to load recent sends: ${error.message}`);
  }

  return (data ?? []) as SentEmail[];
}
