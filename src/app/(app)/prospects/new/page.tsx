import Link from "next/link";
import { ActionSubmitButton } from "@/components/action-submit-button";
import { createProspect } from "../actions";

type NewProspectPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

const inputClassName =
  "mt-2 block w-full rounded-2xl border-2 border-brandInk bg-white/80 px-4 py-3 text-brandInk shadow-sm placeholder:text-brandInk/35 focus:border-brandOrange focus:ring-brandOrange";

export default async function NewProspectPage({
  searchParams
}: NewProspectPageProps) {
  const params = await searchParams;

  return (
    <section className="mx-auto max-w-3xl rounded-[2rem] border-2 border-brandInk bg-brandCream p-6 shadow-[6px_6px_0_#3f120f] sm:p-8">
      <p className="text-xs font-black uppercase tracking-[0.24em] text-brandGreen">
        New prospect
      </p>
      <h2 className="mt-3 text-3xl font-black tracking-tight text-brandInk">
        Add someone worth writing to.
      </h2>
      <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-brandInk/65">
        Keep it useful and specific. Notes can hold any context that will help
        produce a thoughtful email later.
      </p>

      {params.error ? (
        <p className="mt-6 rounded-2xl border-2 border-brandInk bg-brandOrange px-4 py-3 text-sm font-bold text-white">
          {params.error}
        </p>
      ) : null}

      <form action={createProspect} className="mt-8 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="Name" className="text-sm font-bold text-brandInk">
              Name
            </label>
            <input id="Name" name="Name" required className={inputClassName} />
          </div>
          <div>
            <label htmlFor="Company" className="text-sm font-bold text-brandInk">
              Company
            </label>
            <input id="Company" name="Company" required className={inputClassName} />
          </div>
        </div>

        <div>
          <label htmlFor="Email" className="text-sm font-bold text-brandInk">
            Email
          </label>
          <input
            id="Email"
            name="Email"
            type="email"
            required
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor="Website" className="text-sm font-bold text-brandInk">
            Website <span className="font-medium text-brandInk/55">(optional)</span>
          </label>
          <input
            id="Website"
            name="Website"
            type="url"
            placeholder="https://example.com"
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor="Notes" className="text-sm font-bold text-brandInk">
            Notes <span className="font-medium text-brandInk/55">(optional)</span>
          </label>
          <textarea
            id="Notes"
            name="Notes"
            rows={5}
            placeholder="Useful context, a recent project, or why you would like to speak to them."
            className={inputClassName}
          />
        </div>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Link
            href="/prospects"
            className="rounded-2xl border-2 border-brandInk bg-white/70 px-5 py-3 text-center text-sm font-black uppercase tracking-[0.12em] text-brandInk transition hover:bg-white"
          >
            Cancel
          </Link>
          <ActionSubmitButton
            pendingLabel="Saving prospect..."
            pendingMessage="Adding this prospect to your outreach list."
            className="rounded-2xl border-2 border-brandInk bg-brandYellow px-5 py-3 text-sm font-black uppercase tracking-[0.12em] text-brandInk shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandOrange hover:text-white"
          >
            Save prospect
          </ActionSubmitButton>
        </div>
      </form>
    </section>
  );
}
