"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// In Figma the entry steps sit on a light 2px blur / 80% white; every later step uses 9.3px / 50% white.
const LIGHT_STEPS = new Set(["/signin", "/signin/phone"]);

/** Blurred landing page behind the flow cards. It persists across steps and eases between the two looks. */
export function FlowBackdrop({ children }: { children: ReactNode }) {
  const light = LIGHT_STEPS.has(usePathname());
  return (
    <div aria-hidden inert className="pointer-events-none fixed inset-0 overflow-hidden select-none">
      <div
        style={{ filter: `blur(${light ? 2 : 9.3}px)` }}
        className="flex min-h-full -translate-y-7 flex-col transition-[filter] duration-500 ease-out-soft animate-backdrop-in"
      >
        {children}
      </div>
      <div
        className={cn(
          "absolute inset-0 transition-colors duration-500 ease-out-soft animate-fade-in",
          light ? "bg-white/80" : "bg-white/50",
        )}
      />
    </div>
  );
}
