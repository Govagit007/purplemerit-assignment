"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BackLink, NETWORK_ERROR, StepBody, StepHeading } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { FieldMessage } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";
import { updateFlow, useGuardedFlow } from "@/lib/flow-store";
import { useToast } from "@/components/dashboard/toast";
import { sendOtp, verifyOtp } from "@/lib/mock-api";
import { useCountdown } from "@/lib/use-countdown";
import { OTP_LENGTH, formatPhone } from "@/lib/validation";
import { useClearWhenLeft } from "@/lib/use-clear-when-left";

const RESEND_SECONDS = 30;

export default function VerifyStep() {
  const flow = useGuardedFlow((s) => !!s.phone, "/signin/phone");
  if (!flow?.phone) return null;
  return <VerifyForm phone={flow.phone} />;
}

function VerifyForm({ phone }: { phone: string }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [resending, setResending] = useState(false);
  useClearWhenLeft(setPending, false);
  useClearWhenLeft(setResending, false);
  const toast = useToast();
  const { remaining, restart } = useCountdown(RESEND_SECONDS);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending || code.length < OTP_LENGTH) return;
    setPending(true);
    try {
      if (await verifyOtp(phone, code)) {
        updateFlow({ signedIn: true });
        router.push("/onboarding/profile");
        return;
      }
      setError("That code didn't match. Try again.");
    } catch {
      setError(NETWORK_ERROR);
    }
    setPending(false);
  }

  async function onResend() {
    setResending(true);
    try {
      const sent = await sendOtp(phone);
      toast(`Demo SMS · your new code is ${sent}`, undefined, "info");
      setCode("");
      setError(null);
      restart();
    } catch {
      setError(NETWORK_ERROR);
    }
    setResending(false);
  }

  return (
    <StepBody>
      <BackLink href="/signin/phone" />
      <StepHeading title="Enter verification code">
        We sent a {OTP_LENGTH}-digit code to {formatPhone(phone)}.
      </StepHeading>

      <form noValidate onSubmit={onSubmit} className="mt-6">
        <OtpInput
          value={code}
          onChange={(next) => {
            setCode(next);
            setError(null);
          }}
          length={OTP_LENGTH}
          invalid={!!error}
          describedBy={error ? "otp-error" : undefined}
        />
        {error && (
          <FieldMessage id="otp-error" className="mt-6">
            {error}
          </FieldMessage>
        )}

        <p className="mt-6 text-center text-xs leading-4">
          <span className="text-body">Didn&apos;t get a code? </span>
          {remaining > 0 ? (
            <span className="text-heading tabular-nums" aria-live="off">
              Resend in 00:{String(remaining).padStart(2, "0")}
            </span>
          ) : (
            <button
              type="button"
              onClick={onResend}
              disabled={resending}
              className="rounded font-semibold text-ink-900 outline-none underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ink-900 disabled:opacity-60"
            >
              {resending ? "Sending…" : "Resend code"}
            </button>
          )}
        </p>

        <Button type="submit" className="mt-6" disabled={code.length < OTP_LENGTH} loading={pending}>
          Verify
        </Button>
      </form>
    </StepBody>
  );
}
