"use client";

import Image from "next/image";
import { useFormStatus } from "react-dom";

type ActionSubmitButtonProps = {
  children: React.ReactNode;
  className: string;
  disabled?: boolean;
  pendingLabel: string;
  pendingMessage?: string;
};

export function ActionSubmitButton({
  children,
  className,
  disabled = false,
  pendingLabel,
  pendingMessage
}: ActionSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <div className="space-y-3">
      <button
        type="submit"
        disabled={disabled || pending}
        className={`${className} active:translate-y-0.5 active:shadow-none disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0`}
      >
        {pending ? pendingLabel : children}
      </button>

      {pending && pendingMessage ? (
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
          <span>{pendingMessage}</span>
        </div>
      ) : null}
    </div>
  );
}
