"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BackLink, EmailChip, NETWORK_ERROR, StepBody, StepHeading } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { FieldMessage } from "@/components/ui/input";
import { useGuardedFlow } from "@/lib/flow-store";
import { sendPasswordReset } from "@/lib/mock-api";

export default function ForgotPasswordStep() {
  const flow = useGuardedFlow((s) => !!s.email);
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!flow?.email) return null;
  const email = flow.email;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    try {
      await sendPasswordReset(email);
      router.push("/signin/check-inbox");
    } catch {
      setError(NETWORK_ERROR);
      setPending(false);
    }
  }

  return (
    <StepBody>
      <BackLink href="/signin/password" />
      <EmailChip email={email} />
      <StepHeading title="Reset your password">We&apos;ll send a reset link to the email above.</StepHeading>

      <form onSubmit={onSubmit} className="mt-6">
        {error && (
          <FieldMessage id="reset-error" className="mb-4">
            {error}
          </FieldMessage>
        )}
        <Button type="submit" autoFocus loading={pending}>
          Send Reset Link
        </Button>
      </form>
    </StepBody>
  );
}
