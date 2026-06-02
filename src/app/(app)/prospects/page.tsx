import Link from "next/link";
import { getProspects } from "@/lib/prospects";
import { StatusBadge } from "@/components/status-badge";

type ProspectsPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function ProspectsPage({ searchParams }: ProspectsPageProps) {
  const prospects = await getProspects();
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-3xl border-2 border-brandInk bg-brandYellow p-6 shadow-[5px_5px_0_#3f120f] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.24em] text-brandGreen">
            Prospect list
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-brandInk">
            Personal outreach starts here.
          </h2>
          <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-brandInk/70">
            Add a focused contact, keep your notes useful, and move them forward
            when the conversation is ready.
          </p>
        </div>
        <Link
          href="/prospects/new"
          className="shrink-0 rounded-2xl border-2 border-brandInk bg-brandOrange px-5 py-3 text-center text-sm font-black uppercase tracking-[0.12em] text-white shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandGreen"
        >
          Add prospect
        </Link>
      </section>

      {params.error ? (
        <p className="rounded-2xl border-2 border-brandInk bg-brandOrange px-4 py-3 text-sm font-bold text-white">
          {params.error}
        </p>
      ) : null}

      {prospects.length ? (
        <section className="grid gap-4">
          {prospects.map((prospect) => (
            <Link
              key={prospect.id}
              href={`/prospects/${prospect.id}`}
              className="group rounded-3xl border-2 border-brandInk bg-brandCream p-5 shadow-[4px_4px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-white sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-xl font-black tracking-tight text-brandInk">
                    {prospect.name}
                  </h3>
                  <p className="mt-1 text-sm font-bold text-brandInk/70">
                    {prospect.company}
                  </p>
                  <p className="mt-2 text-sm font-medium text-brandInk/60">
                    {prospect.email}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={prospect.status} />
                  <span className="text-lg font-black text-brandOrange transition group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </section>
      ) : (
        <section className="rounded-3xl border-2 border-dashed border-brandInk bg-brandCream p-6 sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-brandGreen">
            Empty list
          </p>
          <h3 className="mt-3 text-2xl font-black tracking-tight text-brandInk">
            Add your first prospect when you are ready.
          </h3>
          <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-brandInk/65">
            Start with one person you genuinely want to speak to. You can add
            the context that will make the eventual email feel considered.
          </p>
        </section>
      )}
    </div>
  );
}
