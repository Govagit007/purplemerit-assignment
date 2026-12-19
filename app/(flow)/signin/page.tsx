"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AuthIntro, MethodSwitch, NETWORK_ERROR, StepBody } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { FieldMessage, Input } from "@/components/ui/input";
import { updateFlow, useFlow } from "@/lib/flow-store";
import { lookupAccount, signInWithProvider } from "@/lib/mock-api";
import { isValidEmail } from "@/lib/validation";
import { useClearWhenLeft } from "@/lib/use-clear-when-left";

export default function EmailStep() {
  const flow = useFlow();
  // Re-mount once storage is readable so "Edit" from a later step comes back pre-filled.
  return <EmailForm key={flow?.email ?? ""} initialEmail={flow?.email ?? ""} />;
}

function EmailForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"email" | "google" | "apple" | null>(null);
  useClearWhenLeft(setPending, null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    const value = email.trim();
    if (!isValidEmail(value)) {
      setError("Please enter a valid email address.");
      return;
    }
    setPending("email");
    try {
      const kind = await lookupAccount(value);
      updateFlow({ email: value });
      router.push(kind === "existing" ? "/signin/password" : "/signin/create-password");
    } catch {
      setError(NETWORK_ERROR);
      setPending(null);
    }
  }

  async function onProvider(provider: "google" | "apple") {
    if (pending) return;
    setPending(provider);
    try {
      await signInWithProvider(provider);
      updateFlow({ signedIn: true });
      router.push("/onboarding/profile");
    } catch {
      setError(NETWORK_ERROR);
      setPending(null);
    }
  }

  return (
    <>
      <StepBody tight>
        <AuthIntro />

        <form noValidate onSubmit={onSubmit}>
          <div className="mt-6 flex items-center justify-between">
            <label htmlFor="email" className="text-base font-semibold text-heading">
              Email
            </label>
            <MethodSwitch href="/signin/phone" icon={<Image src="/icons/device-mobile.svg" alt="" width={16} height={16} unoptimized />}>
              Use Mobile Number
            </MethodSwitch>
          </div>

          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoFocus
            placeholder="you@email.com"
            className="mt-6"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
            invalid={!!error}
            aria-describedby={error ? "email-error" : undefined}
          />
          {error && (
            <FieldMessage id="email-error" className="mt-6">
              {error}
            </FieldMessage>
          )}

          <Button type="submit" className="mt-6" disabled={!email.trim()} loading={pending === "email"}>
            Continue with Email
          </Button>
        </form>
      </StepBody>

      <div className="space-y-3 border-t border-divider px-6 pt-8 pb-10 sm:px-12 sm:pb-12">
        <Button variant="social" onClick={() => onProvider("google")} loading={pending === "google"}>
          <span className="flex size-5"><Image src="/icons/google.svg" alt="" width={19.6} height={20} unoptimized /></span>
          Sign in with Google
        </Button>
        <Button variant="social" onClick={() => onProvider("apple")} loading={pending === "apple"}>
          <Image src="/icons/apple.svg" alt="" width={20} height={20} unoptimized />
          Sign in with Apple
        </Button>
      </div>
    </>
  );
}
