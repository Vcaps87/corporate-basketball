export const DAILY_SEND_LIMIT = 5;

export type GeneratedEmailStatus = "draft" | "approved" | "sending" | "sent";

export function isApprovedForSending(
  status: GeneratedEmailStatus,
  approvedAt: string | null
) {
  return status === "approved" && Boolean(approvedAt);
}

export function isGeneratedEmailLocked(status: GeneratedEmailStatus) {
  return status === "sending" || status === "sent";
}

export function getRemainingSends(sendCount: number) {
  return Math.max(0, DAILY_SEND_LIMIT - sendCount);
}

export function hasReachedDailySendLimit(sendCount: number) {
  return getRemainingSends(sendCount) === 0;
}

export function getLondonSendDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "Europe/London",
    year: "numeric"
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value;

  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function isDailySendLimitError(error: { message?: string } | null) {
  return error?.message?.includes("daily_send_limit_reached") ?? false;
}
