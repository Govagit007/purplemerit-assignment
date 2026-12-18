"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BackLink, EmailChip, StepBody, StepHeading } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { useGuardedFlow } from "@/lib/flow-store";

export default function CheckInboxStep() {
  const flow = useGuardedFlow((s) => !!s.email);
  const router = useRouter();

  if (!flow?.email) return null;

  return (
    <StepBody>
      <BackLink href="/signin/forgot" />
      <EmailChip email={flow.email} />
      <StepHeading title="Check your inbox">We&apos;ve sent a password reset link to {flow.email}.</StepHeading>

      <Button className="mt-6" autoFocus onClick={() => router.push("/signin/password")}>
        Back to Log In
      </Button>

      {/* As in the Figma prototype, "Resend link" goes back to the reset request step. */}
      <p className="mt-6 font-sans text-[13px] leading-[normal] text-hint">
        Didn&apos;t get it?{" "}
        <Link
          href="/signin/forgot"
          className="rounded outline-none underline-offset-2 transition-colors hover:text-ink-900 hover:underline focus-visible:ring-2 focus-visible:ring-ink-900"
        >
          Resend link
        </Link>
      </p>
    </StepBody>
  );
}
