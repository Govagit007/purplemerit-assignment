"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

// Next's App Router has no route-change blocking, so in-app links ask the page first.
// A page with unsaved work registers a guard; it returns true when it took over the navigation (e.g. opened a "Save changes?" dialog).
type Guard = (href: string) => boolean;
let guard: Guard | null = null;

export function setLeaveGuard(next: Guard | null) {
  guard = next;
}

export function GuardedLink({ href, onClick, ...props }: ComponentProps<typeof Link> & { href: string }) {
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        const plainClick = !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0;
        if (plainClick && guard?.(href)) e.preventDefault();
      }}
      {...props}
    />
  );
}
