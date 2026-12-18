import { FlowBackdrop } from "@/components/auth/flow-backdrop";
import { LandingPage } from "@/components/landing/landing-page";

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

      <div className="relative flex min-h-dvh items-center justify-center px-4 py-10">{children}</div>
    </>
  );
}
