import type { ReactNode } from "react";

// Remounts on every navigation, so each dashboard page eases in while the sidebar stays put.
export default function DashboardTemplate({ children }: { children: ReactNode }) {
  return <div className="animate-step-in">{children}</div>;
}
