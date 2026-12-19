"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createSessionStore } from "./session-store";
import type { SiteTheme } from "@/components/website/theme";

// Data the sign-in / onboarding steps hand to each other.
export type Profile = { firstName: string; lastName: string; username: string; avatarUrl: string };
export type FlowState = { email?: string; phone?: string; signedIn?: boolean; profile?: Profile; site?: SiteTheme;
  /** Where the dashboard sends you once signed out (log out → /signin, switch account → /signin/password). */
  signedOutTo?: string;
};

const store = createSessionStore<FlowState>("creators-flow", () => ({}));

export function updateFlow(patch: Partial<FlowState>) {
  store.set((state) => ({ ...state, ...patch }));
}

/** The flow state, or null during server render / hydration (storage isn't readable yet). */
export const useFlow = store.useStore;

/** Like useFlow, but sends the visitor back to the start when a step is opened without what it needs (e.g. a direct URL). */
export function useGuardedFlow(isAllowed: (state: FlowState) => boolean, redirectTo = "/signin"): FlowState | null {
  const flow = useFlow();
  const router = useRouter();
  const allowed = flow !== null && isAllowed(flow);
  const denied = flow !== null && !allowed;

  useEffect(() => {
    if (denied) router.replace(redirectTo);
  }, [denied, redirectTo, router]);

  return allowed ? flow : null;
}
