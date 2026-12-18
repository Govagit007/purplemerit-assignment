"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";

/** How long each dashboard page shows its loading skeleton: long enough to register, short enough not to annoy. */
const SKELETON_MS = 650;

// Remounts on every navigation, so each dashboard page shows its skeleton, then eases in while the sidebar stays put.
export default function DashboardTemplate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), SKELETON_MS);
    return () => clearTimeout(t);
  }, []);
  // The page renders underneath from the start (Next requires the segment to render); it's revealed once ready.
  return (
    <>
      {!ready && <PageSkeleton />}
      <div className={ready ? "animate-step-in" : "hidden"}>{children}</div>
    </>
  );
}
