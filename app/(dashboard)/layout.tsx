import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PRIVATE_ROBOTS } from "@/lib/site";
import { DashboardShell } from "@/components/dashboard/shell";

// The dashboard is behind sign-in: keep it out of search results.
export const metadata: Metadata = { robots: PRIVATE_ROBOTS };

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
