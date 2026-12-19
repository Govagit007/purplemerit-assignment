"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AuthIntro, MethodSwitch, NETWORK_ERROR, StepBody } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { FieldMessage, Input } from "@/components/ui/input";
import { updateFlow, useFlow } from "@/lib/flow-store";
import { useToast } from "@/components/dashboard/toast";
import { sendOtp } from "@/lib/mock-api";
import { formatPhone, isValidPhone, parsePhoneInput } from "@/lib/validation";
import { useClearWhenLeft } from "@/lib/use-clear-when-left";

export default function PhoneStep() {
  const flow = useFlow();
  return <PhoneForm key={flow?.phone ?? ""} initialPhone={flow?.phone ?? ""} />;
}

function PhoneForm({ initialPhone }: { initialPhone: string }) {
  const router = useRouter();
  const [digits, setDigits] = useState(initialPhone);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  useClearWhenLeft(setPending, false);
  const toast = useToast();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending || digits.length < 10) return;
    if (!isValidPhone(digits)) {
      setError("Please enter a valid mobile number.");
      return;
    }
    setPending(true);
    try {
      const code = await sendOtp(digits);
      updateFlow({ phone: digits });
      router.push("/signin/verify");
      toast(`Demo SMS · your Creators.app code is ${code}`, undefined, "info");
    } catch {
      setError(NETWORK_ERROR);
      setPending(false);
    }
  }

  return (
    <>
      <StepBody tight>
        <AuthIntro />

        <form noValidate onSubmit={onSubmit}>
          <div className="mt-6 flex items-center justify-between">
            <label htmlFor="phone" className="text-base font-semibold text-heading">
              Mobile number
            </label>
            <MethodSwitch
              href="/signin"
              icon={<Image src="/icons/envelope.svg" alt="" width={16} height={16} unoptimized />}
            >
              Use Email
            </MethodSwitch>
          </div>

          <Input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            autoFocus
            placeholder="+91 00000 00000"
            className="mt-6"
            value={formatPhone(digits)}
            onChange={(e) => {
              setDigits(parsePhoneInput(e.target.value));
              setError(null);
            }}
            invalid={!!error}
            aria-describedby={error ? "phone-error" : undefined}
          />
          {error && (
            <FieldMessage id="phone-error" className="mt-6">
              {error}
            </FieldMessage>
          )}

          <Button type="submit" className="mt-6" disabled={digits.length < 10} loading={pending}>
            Send Code
          </Button>
        </form>
      </StepBody>
      <div aria-hidden className="border-t border-divider" />
    </>
  );
}
