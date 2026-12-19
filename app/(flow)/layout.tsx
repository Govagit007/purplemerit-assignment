import { FlowBackdrop } from "@/components/auth/flow-backdrop";
import { LandingPage } from "@/components/landing/landing-page";
import type { Metadata } from "next";
import { ToastProvider } from "@/components/dashboard/toast";
import { PRIVATE_ROBOTS } from "@/lib/site";

// Sign-in and onboarding steps: useful to people, not to search results.
export const metadata: Metadata = { robots: PRIVATE_ROBOTS };

/**
 * Sign-in and onboarding sit on top of a blurred copy of the landing page, as in the design.
 * This layout persists across every step, so the backdrop animates in once and then stays put.
 */
export default function FlowLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FlowBackdrop>
        <LandingPage />
      </FlowBackdrop>

      {/* Lives in the layout, so a toast shown on one step stays up while the next step loads. */}
      <ToastProvider>
        <div className="relative flex min-h-dvh items-center justify-center px-4 py-10">{children}</div>
      </ToastProvider>
    </>
  );
}
