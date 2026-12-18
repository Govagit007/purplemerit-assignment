"use client";

import Image from "next/image";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { EyeIcon, EyeOffIcon } from "./icons";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
  /** Element shown inside the field on the right (e.g. the show-password toggle). */
  end?: ReactNode;
};

export function Input({ invalid, end, className, ...props }: InputProps) {
  return (
    <div className="relative">
      <input
        aria-invalid={invalid || undefined}
        className={cn(
          "h-14 w-full rounded-lg bg-white px-4 text-base text-heading outline-none placeholder:text-field-placeholder",
          "transition-[border-color,box-shadow] duration-150 ease-out",
          invalid
            ? "border-[1.5px] border-danger focus:ring-4 focus:ring-danger/10"
            : "border border-field hover:border-field-hover focus:ring-4 focus:ring-ink-900/5",
          end ? "pr-12" : undefined,
          className,
        )}
        {...props}
      />
      {end && <div className="absolute inset-y-0 right-[10px] flex items-center">{end}</div>}
    </div>
  );
}

export function PasswordInput(props: Omit<InputProps, "type" | "end">) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      end={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="flex size-9 items-center justify-center rounded-full text-ink-900 outline-none transition-colors hover:bg-chip focus-visible:ring-2 focus-visible:ring-ink-900"
        >
          {visible ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
        </button>
      }
    />
  );
}

type FieldMessageProps = { id: string; tone?: "error" | "hint"; className?: string; children: ReactNode };

/** Error or hint text under a field. Errors are announced to screen readers. */
export function FieldMessage({ id, tone = "error", className, children }: FieldMessageProps) {
  if (tone === "hint") {
    return (
      <p id={id} className={cn("font-sans text-[12px] leading-[normal] text-hint", className)}>
        {children}
      </p>
    );
  }
  return (
    <p id={id} role="alert" className={cn("flex items-center gap-1.5 font-sans text-[12px] leading-[normal] text-danger animate-message-in", className)}>
      <Image src="/icons/warning.svg" alt="" width={14} height={14} unoptimized className="shrink-0" />
      <span>{children}</span>
    </p>
  );
}
