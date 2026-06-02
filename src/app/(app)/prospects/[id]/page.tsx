import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionSubmitButton } from "@/components/action-submit-button";
import { GenerateEmailForm } from "@/components/generate-email-form";
import { StatusBadge } from "@/components/status-badge";
import {
  getLatestGeneratedEmail,
  getProspect,
  isManuallyEditableProspectStatus,
  manuallyEditableProspectStatuses
} from "@/lib/prospects";
import { updateProspectStatus } from "../actions";

type ProspectPageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    created?: string;
    generated?: string;
    updated?: string;
    error?: string;
  }>;
};

export default async function ProspectPage({
  params,
  searchParams
}: ProspectPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const [prospect, generatedEmail] = await Promise.all([
    getProspect(id),
    getLatestGeneratedEmail(id)
  ]);

  if (!prospect) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/prospects"
        className="inline-flex text-sm font-black uppercase tracking-[0.12em] text-white transition hover:text-brandYellow"
      >
        ← Back to prospects
      </Link>

      {query.created || query.generated || query.updated ? (
        <p className="rounded-2xl border-2 border-brandInk bg-brandGreen px-4 py-3 text-sm font-bold text-white">
          {query.created
            ? "Prospect added."
            : query.generated
              ? "Email draft generated."
              : "Prospect status updated."}
        </p>
      ) : null}

      {query.error ? (
        <p className="rounded-2xl border-2 border-brandInk bg-brandOrange px-4 py-3 text-sm font-bold text-white">
          {query.error}
        </p>
      ) : null}

      <section className="rounded-[2rem] border-2 border-brandInk bg-brandCream p-6 shadow-[6px_6px_0_#3f120f] sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.24em] text-brandGreen">
              Prospect
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-brandInk">
              {prospect.name}
            </h2>
            <p className="mt-2 text-base font-bold text-brandInk/70">
              {prospect.company}
            </p>
          </div>
          <StatusBadge status={prospect.status} />
        </div>

        <dl className="mt-8 grid gap-5 border-t-2 border-brandInk/15 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-black uppercase tracking-[0.16em] text-brandGreen">
              Email
            </dt>
            <dd className="mt-2 break-all text-sm font-bold text-brandInk">
              {prospect.email}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-black uppercase tracking-[0.16em] text-brandGreen">
              Website
            </dt>
            <dd className="mt-2 break-all text-sm font-bold text-brandInk">
              {prospect.website ? (
                <a
                  href={prospect.website}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-brandOrange decoration-2 underline-offset-4"
                >
                  {prospect.website}
                </a>
              ) : (
                "Not added"
              )}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-black uppercase tracking-[0.16em] text-brandGreen">
              Notes
            </dt>
            <dd className="mt-2 whitespace-pre-wrap text-sm font-medium leading-6 text-brandInk/75">
              {prospect.notes || "No notes added yet."}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-3xl border-2 border-brandInk bg-brandCream p-6 shadow-[4px_4px_0_#3f120f]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-brandGreen">
              Personalised email
            </p>
            <h3 className="mt-2 text-2xl font-black tracking-tight text-brandInk">
              {generatedEmail ? "Latest generated draft" : "Generate a first draft"}
            </h3>
          </div>
          <GenerateEmailForm
            prospectId={prospect.id}
            hasGeneratedEmail={Boolean(generatedEmail)}
          />
        </div>

        {generatedEmail ? (
          <div className="mt-6 space-y-5 border-t-2 border-brandInk/15 pt-6">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-brandGreen">
                Subject
              </p>
              <p className="mt-2 text-sm font-bold text-brandInk">
                {generatedEmail.subject}
              </p>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-brandGreen">
                Body
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm font-medium leading-6 text-brandInk/75">
                {generatedEmail.body}
              </p>
            </div>
            <p className="rounded-2xl border-2 border-dashed border-brandInk/40 bg-brandYellow/35 px-4 py-3 text-sm font-bold text-brandInk/70">
              Nothing can be sent from this screen. Review the subject and body,
              make any edits, then explicitly approve the final draft.
            </p>
            <Link
              href={`/emails/${generatedEmail.id}/review`}
              className="inline-flex rounded-2xl border-2 border-brandInk bg-brandOrange px-5 py-3 text-sm font-black uppercase tracking-[0.12em] text-white shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandGreen"
            >
              Review, edit and approve
            </Link>
          </div>
        ) : (
          <p className="mt-5 max-w-xl text-sm font-medium leading-6 text-brandInk/65">
            The draft will use this prospect&apos;s details and notes. You will
            review and edit it before any sending is enabled.
          </p>
        )}
      </section>

      <section className="rounded-3xl border-2 border-brandInk bg-brandYellow p-6 shadow-[4px_4px_0_#3f120f]">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-brandGreen">
          Update status
        </p>
        {isManuallyEditableProspectStatus(prospect.status) ? (
          <form
            action={updateProspectStatus}
            className="mt-4 flex flex-col gap-3 sm:flex-row"
          >
            <input type="hidden" name="id" value={prospect.id} />
            <select
              name="status"
              defaultValue={prospect.status}
              className="min-w-0 flex-1 rounded-2xl border-2 border-brandInk bg-white px-4 py-3 text-sm font-bold text-brandInk focus:border-brandOrange focus:ring-brandOrange"
            >
              {manuallyEditableProspectStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
            <ActionSubmitButton
              pendingLabel="Saving status..."
              pendingMessage="Updating this prospect's status."
              className="rounded-2xl border-2 border-brandInk bg-brandOrange px-5 py-3 text-sm font-black uppercase tracking-[0.12em] text-white shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandGreen"
            >
              Save status
            </ActionSubmitButton>
          </form>
        ) : null}
        <p className="mt-4 text-xs font-bold leading-5 text-brandInk/65">
          Approval is controlled from the email review page. Sent status is
          reserved for the manual Gmail send action.
        </p>
      </section>
    </div>
  );
}
