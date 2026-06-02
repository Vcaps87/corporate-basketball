import Image from "next/image";
import Link from "next/link";
import { GmailConnectLink } from "@/components/gmail-connect-link";
import { requireUser } from "@/lib/auth";
import { isGmailConnected } from "@/lib/gmail";
import { getDashboardStats, getRecentSentEmails } from "@/lib/prospects";

type DashboardPageProps = {
  searchParams: Promise<{
    gmail_connected?: string;
    gmail_error?: string;
  }>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const [{ user }, stats, recentSentEmails, query] = await Promise.all([
    requireUser(),
    getDashboardStats(),
    getRecentSentEmails(),
    searchParams
  ]);
  const gmailConnected = await isGmailConnected(user.id);
  const statCards = [
    {
      label: "Today's sends",
      value: stats.todaysSends,
      helper: "Your approved sends today.",
      accent: "bg-brandYellow"
    },
    {
      label: "Remaining sends",
      value: stats.remainingSends,
      helper: "Available before today's limit.",
      accent: "bg-brandOrange"
    },
    {
      label: "Total prospects",
      value: stats.totalProspects,
      helper: "Contacts ready for outreach.",
      accent: "bg-brandGreen"
    }
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-brandInk bg-brandYellow px-6 py-7 shadow-[5px_5px_0_#3f120f] sm:px-8 sm:py-9">
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-brandGreen">
            Private outreach workspace
          </p>
          <h2 className="mt-3 max-w-xl text-3xl font-black tracking-tight text-brandInk sm:text-4xl">
            Thoughtful outreach, one good email at a time.
          </h2>
          <p className="mt-4 max-w-xl text-sm font-medium leading-6 text-brandInk/75 sm:text-base">
            Keep the list focused, add a human touch, and review every message
            before it leaves your inbox.
          </p>
        </div>
        <Image
          src="/ball.svg"
          alt=""
          width={500}
          height={500}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -right-10 w-36 rotate-[-10deg] opacity-35 sm:-bottom-20 sm:right-4 sm:w-56 sm:opacity-45"
        />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {statCards.map((card) => (
          <article
            key={card.label}
            className="rounded-3xl border-2 border-brandInk bg-brandCream p-5 shadow-[4px_4px_0_#3f120f] sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-black uppercase tracking-[0.12em] text-brandInk/70">
                {card.label}
              </p>
              <span
                className={`h-3 w-3 rounded-full border border-brandInk ${card.accent}`}
              />
            </div>
            <p className="mt-4 text-5xl font-black tracking-tight text-brandInk">
              {card.value}
            </p>
            <p className="mt-3 text-sm font-medium leading-6 text-brandInk/65">
              {card.helper}
            </p>
          </article>
        ))}
      </section>

      {stats.remainingSends === 0 ? (
        <p className="rounded-2xl border-2 border-brandInk bg-brandOrange px-4 py-3 text-sm font-bold text-white">
          Today&apos;s five-email limit has been reached. Manual sending becomes
          available again tomorrow.
        </p>
      ) : null}

      <details className="group rounded-3xl border-2 border-brandInk bg-brandCream p-6 shadow-[4px_4px_0_#3f120f] sm:p-8">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-brandGreen">
              How to use it
            </p>
            <h3 className="mt-2 text-xl font-black tracking-tight text-brandInk sm:text-2xl">
              Four deliberate steps from prospect to send.
            </h3>
          </div>
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-brandInk bg-brandYellow text-xl font-black text-brandInk transition group-open:rotate-45">
            +
          </span>
        </summary>
        <div className="mt-6 grid gap-4 border-t-2 border-brandInk/15 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["1", "Add a prospect", "Add their details and the useful context you know."],
            ["2", "Generate a draft", "Let the app write a thoughtful first version."],
            ["3", "Review and approve", "Open the review page, edit the email, then approve it."],
            ["4", "Send manually", "Send the approved email when you are happy with every word."]
          ].map(([number, title, description]) => (
            <article
              key={number}
              className="rounded-2xl border-2 border-brandInk/75 bg-white/65 p-4"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-brandInk bg-brandYellow text-sm font-black text-brandInk">
                {number}
              </span>
              <h4 className="mt-3 text-base font-black text-brandInk">{title}</h4>
              <p className="mt-2 text-sm font-medium leading-5 text-brandInk/65">
                {description}
              </p>
            </article>
          ))}
        </div>
      </details>

      {query.gmail_connected || query.gmail_error ? (
        <p
          className={`rounded-2xl border-2 border-brandInk px-4 py-3 text-sm font-bold text-white ${
            query.gmail_connected ? "bg-brandGreen" : "bg-brandOrange"
          }`}
        >
          {query.gmail_connected ? "Gmail connected successfully." : query.gmail_error}
        </p>
      ) : null}

      <section className="rounded-3xl border-2 border-brandInk bg-brandCream p-6 shadow-[4px_4px_0_#3f120f]">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-brandGreen">
          Gmail connection
        </p>
        <h3 className="mt-2 text-2xl font-black tracking-tight text-brandInk">
          {gmailConnected ? "james@nudge5.net is connected." : "Connect your sending account."}
        </h3>
        <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-brandInk/65">
          {gmailConnected
            ? "The app can send manually approved emails using Gmail's send-only permission."
            : "Connect james@nudge5.net before sending. The app asks for Gmail's send-only permission and cannot read your inbox."}
        </p>
        {!gmailConnected ? (
          <GmailConnectLink />
        ) : null}
      </section>

      <section className="rounded-3xl border-2 border-brandInk bg-brandCream p-6 shadow-[4px_4px_0_#3f120f] sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-brandGreen">
          Recent sends
        </p>
        <h3 className="mt-2 text-2xl font-black tracking-tight text-brandInk">
          Emails sent from your workspace.
        </h3>

        {recentSentEmails.length ? (
          <div className="mt-5 divide-y-2 divide-brandInk/10">
            {recentSentEmails.map((email) => (
              <article
                key={email.id}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-black text-brandInk">{email.subject}</p>
                  <p className="mt-1 text-sm font-medium text-brandInk/65">
                    To {email.recipient_email}
                  </p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.1em] text-brandGreen">
                    {new Intl.DateTimeFormat("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short"
                    }).format(new Date(email.sent_at))}
                  </p>
                </div>
                <Link
                  href={`/prospects/${email.prospect_id}`}
                  className="inline-flex w-fit rounded-full border-2 border-brandInk bg-brandYellow px-4 py-2 text-xs font-black uppercase tracking-[0.1em] text-brandInk transition hover:bg-brandOrange hover:text-white"
                >
                  View prospect
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm font-medium leading-6 text-brandInk/65">
            Your first successful send will appear here.
          </p>
        )}
      </section>

      <section className="relative overflow-hidden rounded-3xl border-2 border-dashed border-brandInk bg-brandCream/95 p-6 sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-brandGreen">
            Prospect list
          </p>
          <h2 className="mt-3 text-2xl font-black tracking-tight text-brandInk">
            Your outreach list is ready for its first prospect.
          </h2>
          <p className="mt-4 max-w-xl text-sm font-medium leading-6 text-brandInk/65">
            Keep the list deliberate. A useful note now will make the eventual
            outreach email much more personal.
          </p>
          <Link
            href="/prospects/new"
            className="mt-5 inline-flex rounded-2xl border-2 border-brandInk bg-brandYellow px-5 py-3 text-sm font-black uppercase tracking-[0.12em] text-brandInk shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandOrange hover:text-white"
          >
            Add prospect
          </Link>
        </div>
        <Image
          src="/ball.svg"
          alt=""
          width={500}
          height={500}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -right-10 w-32 rotate-12 opacity-15 sm:w-40"
        />
      </section>
    </div>
  );
}
