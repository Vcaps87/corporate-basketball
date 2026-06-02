"use client";

import Image from "next/image";
import { useState } from "react";

export function GmailConnectLink() {
  const [opening, setOpening] = useState(false);

  return (
    <div className="mt-5 space-y-3">
      <a
        href="/api/auth/google/connect"
        onClick={() => setOpening(true)}
        className="inline-flex rounded-2xl border-2 border-brandInk bg-brandYellow px-5 py-3 text-sm font-black uppercase tracking-[0.12em] text-brandInk shadow-[3px_3px_0_#3f120f] transition hover:-translate-y-0.5 hover:bg-brandOrange hover:text-white active:translate-y-0.5 active:shadow-none"
      >
        {opening ? "Opening Google..." : "Connect Gmail"}
      </a>

      {opening ? (
        <div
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
            className="h-7 w-7 shrink-0 animate-spin rounded-full border border-brandInk"
          />
          <span>Opening Google&apos;s secure connection screen.</span>
        </div>
      ) : null}
    </div>
  );
}
