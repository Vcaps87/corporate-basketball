import Image from "next/image";

export default function AppLoading() {
  return (
    <section className="rounded-3xl border-2 border-brandInk bg-brandCream p-6 shadow-[4px_4px_0_#3f120f] sm:p-8">
      <div className="flex max-w-lg items-center gap-4">
        <Image
          src="/ball.svg"
          alt=""
          width={500}
          height={500}
          aria-hidden="true"
          className="h-12 w-12 shrink-0 animate-spin rounded-full border-2 border-brandInk"
        />
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-brandGreen">
            Loading
          </p>
          <p className="mt-1 text-sm font-bold leading-6 text-brandInk">
            Getting the next step ready.
          </p>
        </div>
      </div>
    </section>
  );
}
