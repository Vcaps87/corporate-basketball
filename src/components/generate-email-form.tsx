"use client";

import Image from "next/image";
import { useFormStatus } from "react-dom";
import { generateProspectEmail } from "@/app/(app)/prospects/actions";

type GenerateEmailFormProps = {
  hasGeneratedEmail: boolean;
  prospectId: string;
};

function GenerateEmailButton({ hasGeneratedEmail }: { hasGeneratedEmail: boolean }) {
  const { pending } = useFormStatus();

  return (
    <div className="space-y-3">
      <button
        type="submit"
        disabled={pending}
        aria-describedby={pending ? "email-generation-status" : undefined}
        className="w-full rounded-2xl border-2 border-brandInk bg-brandYellow px-5 py-3 text-sm font-black uppercase tracking-[0.12em] text-brandInk shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandOrange hover:text-white active:translate-y-0.5 active:shadow-none disabled:cursor-wait disabled:bg-brandCream disabled:text-brandInk/60 disabled:hover:translate-y-0 sm:w-auto"
      >
        {pending
          ? "Writing your draft..."
          : hasGeneratedEmail
            ? "Generate new draft"
            : "Generate email"}
      </button>

      {pending ? (
        <div
          id="email-generation-status"
          role="status"
          aria-live="polite"
          className="flex max-w-sm items-center gap-3 rounded-2xl border-2 border-brandInk bg-brandYellow/55 px-3 py-2 text-xs font-bold leading-5 text-brandInk"
        >
          <Image
            src="/ball.svg"
            alt=""
            width={500}
            height={500}
            aria-hidden="true"
            className="h-8 w-8 shrink-0 animate-spin rounded-full border border-brandInk"
          />
          <span>
            Taking a thoughtful pass. This can take a little longer with the
            highest-quality model.
          </span>
        </div>
      ) : null}
    </div>
  );
}

export function GenerateEmailForm({
  hasGeneratedEmail,
  prospectId
}: GenerateEmailFormProps) {
  return (
    <form action={generateProspectEmail}>
      <input type="hidden" name="id" value={prospectId} />
      <GenerateEmailButton hasGeneratedEmail={hasGeneratedEmail} />
    </form>
  );
}
