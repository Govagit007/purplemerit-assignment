import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { LogoMark } from "@/components/ui/logo";

/** Shared copy for generic failures from the (mock) API. */
export const NETWORK_ERROR = "Something went wrong. Check your connection and try again.";

/** Logo + "Welcome to Creators.app" block at the top of the entry steps. */
export function AuthIntro() {
  return (
    <div className="flex flex-col items-center text-center">
      <div aria-hidden className="flex size-[72px] items-center justify-center rounded-full bg-[#1d0074]">
        <LogoMark className="h-10" />
      </div>
      <h1 className="mt-6 text-xl leading-7 font-semibold text-heading">Welcome to Creators.app</h1>
      <p className="mt-1 text-base text-body">Please sign in or sign up below.</p>
    </div>
  );
}

/** Padding used by every auth step. */
/** `tight` is the 32px bottom used above a divider (sign-in entry steps). */
export function StepBody({ tight, children }: { tight?: boolean; children: ReactNode }) {
  return <div className={cn("px-6 pt-10 pb-10 sm:px-12 sm:pt-12", tight ? "sm:pb-8" : "sm:pb-12")}>{children}</div>;
}

export function BackLink({ href, label = "Back" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="-m-2 flex size-8 items-center justify-center rounded-full text-body outline-none transition-colors hover:bg-chip hover:text-ink-900 focus-visible:ring-2 focus-visible:ring-ink-900"
    >
      <ArrowLeftIcon className="size-4" />
    </Link>
  );
}

/** The grey "aanya@example.com · Edit" bar shown on every step after the email is entered. */
export function EmailChip({ email }: { email: string }) {
  return (
    <div className="mt-6 flex h-14 items-center justify-between gap-4 rounded-lg bg-chip px-4">
      <span className="truncate text-base text-heading">{email}</span>
      <Link
        href="/signin"
        className="rounded text-base font-semibold text-ink-900 outline-none underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ink-900"
      >
        Edit<span className="sr-only"> email address</span>
      </Link>
    </div>
  );
}

export function StepHeading({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("mt-6", className)}>
      <h1 className="text-lg leading-7 font-medium text-heading">{title}</h1>
      <p className="mt-1 text-base text-body">{children}</p>
    </div>
  );
}

/** "Use Mobile Number" / "Use Email" switch next to the field label. */
export function MethodSwitch({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="-mr-1 flex items-center gap-1.5 rounded px-1 text-base font-semibold text-body outline-none transition-colors hover:text-ink-900 focus-visible:ring-2 focus-visible:ring-ink-900"
    >
      {icon}
      {children}
    </Link>
  );
}
