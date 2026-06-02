import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionSubmitButton } from "@/components/action-submit-button";
import { requireUser } from "@/lib/auth";
import { isGmailConnected } from "@/lib/gmail";
import {
  getDailySendStatus,
  getGeneratedEmail,
  getProspect
} from "@/lib/prospects";
import { isGeneratedEmailLocked } from "@/lib/send-policy";
import {
  approveGeneratedEmail,
  sendApprovedEmail,
  updateGeneratedEmail
} from "../../actions";

type ReviewEmailPageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    approved?: string;
    saved?: string;
    sent?: string;
    limit_reached?: string;
    error?: string;
  }>;
};

const inputClassName =
  "mt-2 block w-full rounded-2xl border-2 border-brandInk bg-white/90 px-4 py-3 text-brandInk shadow-sm placeholder:text-brandInk/35 focus:border-brandOrange focus:ring-brandOrange";

export default async function ReviewEmailPage({
  params,
  searchParams
}: ReviewEmailPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const { user } = await requireUser();
  const email = await getGeneratedEmail(id);

  if (!email) {
    notFound();
  }

  const prospect = await getProspect(email.prospect_id);

  if (!prospect) {
    notFound();
  }

  const isApproved = email.status === "approved";
  const isSending = email.status === "sending";
  const isSent = email.status === "sent";
  const isLocked = isGeneratedEmailLocked(email.status);
  const [gmailConnected, dailySendStatus] = await Promise.all([
    isGmailConnected(user.id),
    getDailySendStatus()
  ]);
  const limitReached = dailySendStatus.limitReached || Boolean(query.limit_reached);

  return (
    <div className="space-y-6">
      <Link
        href={`/prospects/${prospect.id}`}
        className="inline-flex text-sm font-black uppercase tracking-[0.12em] text-white transition hover:text-brandYellow"
      >
        ← Back to {prospect.name}
      </Link>

      {query.saved || query.approved || query.sent ? (
        <p className="rounded-2xl border-2 border-brandInk bg-brandGreen px-4 py-3 text-sm font-bold text-white">
          {query.sent
            ? "Email sent successfully."
            : query.approved
              ? "Email approved and ready for manual sending."
              : "Draft saved."}
        </p>
      ) : null}

      {query.error ? (
        <p className="rounded-2xl border-2 border-brandInk bg-brandOrange px-4 py-3 text-sm font-bold text-white">
          {query.error}
        </p>
      ) : null}

      {limitReached && !isSent ? (
        <p className="rounded-2xl border-2 border-brandInk bg-brandOrange px-4 py-3 text-sm font-bold text-white">
          Today&apos;s five-email limit has been reached. This draft is safe and
          can be sent manually tomorrow.
        </p>
      ) : null}

      <section className="rounded-[2rem] border-2 border-brandInk bg-brandYellow p-6 shadow-[6px_6px_0_#3f120f] sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.24em] text-brandGreen">
              Step 1 of 3: review and edit
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-brandInk">
              Check every word before approval.
            </h2>
            <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-brandInk/70">
              This email is addressed to {prospect.name} at {prospect.company}.
              Saving edits resets approval so the final version is always
              reviewed deliberately.
            </p>
          </div>
          <span
            className={`inline-flex w-fit rounded-full border-2 border-brandInk px-3 py-1 text-xs font-black uppercase tracking-[0.12em] ${
              isSent
                ? "bg-brandOrange text-white"
                : isSending
                  ? "bg-brandBlue text-white"
                : isApproved
                  ? "bg-brandGreen text-white"
                  : "bg-brandCream text-brandInk"
            }`}
          >
            {email.status}
          </span>
        </div>
      </section>

      <section className="rounded-[2rem] border-2 border-brandInk bg-brandCream p-6 shadow-[6px_6px_0_#3f120f] sm:p-8">
        <form action={updateGeneratedEmail} className="space-y-5">
          <input type="hidden" name="id" value={email.id} />
          <div>
            <label htmlFor="subject" className="text-sm font-black text-brandInk">
              Subject
            </label>
            <input
              id="subject"
              name="subject"
              defaultValue={email.subject}
              required
              disabled={isLocked}
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="body" className="text-sm font-black text-brandInk">
              Body
            </label>
            <textarea
              id="body"
              name="body"
              defaultValue={email.body}
              required
              disabled={isLocked}
              rows={14}
              className={inputClassName}
            />
          </div>

          <div className="flex flex-col gap-3 border-t-2 border-brandInk/15 pt-5 sm:flex-row sm:justify-end">
            <ActionSubmitButton
              disabled={isLocked}
              pendingLabel="Saving edits..."
              pendingMessage="Saving your revised email draft."
              className="rounded-2xl border-2 border-brandInk bg-white px-5 py-3 text-sm font-black uppercase tracking-[0.12em] text-brandInk shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandYellow disabled:cursor-not-allowed disabled:opacity-50"
            >
              Save edits
            </ActionSubmitButton>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border-2 border-brandInk bg-brandCream p-6 shadow-[4px_4px_0_#3f120f]">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-brandGreen">
          Step 2 of 3: approval gate
        </p>
        <h3 className="mt-2 text-2xl font-black tracking-tight text-brandInk">
          {isSent
            ? "This draft has already been sent."
            : isSending
              ? "This draft is being processed."
              : isApproved
                ? "This draft is approved."
                : "Approve the final draft manually."}
        </h3>
        <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-brandInk/65">
          {isSending
            ? "Edits and approval are locked while the manual send is processed."
            : isApproved
            ? "Any future edit will return it to draft status and require approval again."
            : "Approval records that you have reviewed this exact saved version. Sending remains unavailable until Gmail setup is complete."}
        </p>

        {!isApproved && !isLocked ? (
          <form action={approveGeneratedEmail} className="mt-5">
            <input type="hidden" name="id" value={email.id} />
            <ActionSubmitButton
              pendingLabel="Approving email..."
              pendingMessage="Recording your approval for this exact draft."
              className="rounded-2xl border-2 border-brandInk bg-brandGreen px-5 py-3 text-sm font-black uppercase tracking-[0.12em] text-white shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandOrange"
            >
              Approve this email
            </ActionSubmitButton>
          </form>
        ) : null}
      </section>

      <section className="rounded-3xl border-2 border-brandInk bg-brandCream p-6 shadow-[4px_4px_0_#3f120f]">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-brandGreen">
          Step 3 of 3: manual send
        </p>
        <h3 className="mt-2 text-2xl font-black tracking-tight text-brandInk">
          {isSent
            ? "This email has been sent."
            : isSending
              ? "This email is being processed."
              : limitReached
                ? "Today's send allowance has been used."
            : isApproved
              ? "Send the approved email when you are ready."
              : "Approval is required before sending."}
        </h3>
        <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-brandInk/65">
          {isSent
            ? `Sent to ${prospect.email}.`
            : isSending
              ? "The send is already in progress. If this remains after a refresh, do not retry: check Gmail Sent Items first."
              : limitReached
                ? "The five-email daily limit resets tomorrow. This approved draft remains ready to send."
            : gmailConnected
              ? `This sends one email manually from james@nudge5.net to ${prospect.email}.`
              : "Connect james@nudge5.net from the dashboard before sending. The app uses Gmail's send-only permission."}
        </p>

        {!isSent && !isSending ? (
          <p className="mt-4 text-xs font-black uppercase tracking-[0.14em] text-brandGreen">
            {dailySendStatus.remainingSends} of 5 manual sends remaining today
          </p>
        ) : null}

        {!gmailConnected && !isLocked && !limitReached ? (
          <Link
            href="/dashboard"
            className="mt-5 inline-flex rounded-2xl border-2 border-brandInk bg-brandYellow px-5 py-3 text-sm font-black uppercase tracking-[0.12em] text-brandInk shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandOrange hover:text-white"
          >
            Go to Gmail setup
          </Link>
        ) : null}

        {gmailConnected && isApproved && !isSent && !limitReached ? (
          <form action={sendApprovedEmail} className="mt-5">
            <input type="hidden" name="id" value={email.id} />
            <ActionSubmitButton
              pendingLabel="Sending email..."
              pendingMessage="Sending this approved email through Gmail."
              className="rounded-2xl border-2 border-brandInk bg-brandOrange px-5 py-3 text-sm font-black uppercase tracking-[0.12em] text-white shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandGreen"
            >
              Send email manually
            </ActionSubmitButton>
          </form>
        ) : null}
      </section>
    </div>
  );
}
