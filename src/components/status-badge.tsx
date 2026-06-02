import type { ProspectStatus } from "@/lib/prospects";

const statusStyles: Record<ProspectStatus, string> = {
  new: "bg-brandYellow",
  drafted: "bg-brandBlue text-white",
  approved: "bg-brandGreen text-white",
  sent: "bg-brandOrange text-white"
};

export function StatusBadge({ status }: { status: ProspectStatus }) {
  return (
    <span
      className={`inline-flex rounded-full border-2 border-brandInk px-3 py-1 text-xs font-black uppercase tracking-[0.12em] ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
