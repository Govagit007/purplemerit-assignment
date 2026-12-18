"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BackLink, EmailChip, NETWORK_ERROR, StepBody, StepHeading } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { FieldMessage, PasswordInput } from "@/components/ui/input";
import { updateFlow, useGuardedFlow } from "@/lib/flow-store";
import { signInWithPassword } from "@/lib/mock-api";

export default function PasswordStep() {
  const flow = useGuardedFlow((s) => !!s.email);
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!flow?.email) return null;
  const email = flow.email;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending || !password) return;
    setPending(true);
    try {
      const profile = await signInWithPassword(email, password);
      if (profile) {
        // Existing account: onboarding is already done, so skip profile + website (Figma dev note on 3a).
        updateFlow({ signedIn: true, profile });
        router.push("/bookings");
        return;
      }
      setError("Incorrect password. Try again or reset it.");
    } catch {
      setError(NETWORK_ERROR);
    }
    setPending(false);
  }

  return (
    <StepBody>
      <BackLink href="/signin" />
      <EmailChip email={email} />
      <StepHeading title="Enter your password">Welcome back! Enter your password to continue.</StepHeading>

      <form noValidate onSubmit={onSubmit} className="mt-6">
        <label htmlFor="password" className="sr-only">
          Password
        </label>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          autoFocus
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError(null);
          }}
          invalid={!!error}
          aria-describedby={error ? "password-error" : undefined}
        />
        {error && (
          <FieldMessage id="password-error" className="mt-2">
            {error}
          </FieldMessage>
        )}

        <div className="mt-2 flex justify-end">
          <Link
            href="/signin/forgot"
            className="rounded text-base font-semibold text-ink-900 outline-none underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ink-900"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" className="mt-6" disabled={!password} loading={pending}>
          Log In
        </Button>
      </form>
    </StepBody>
  );
}
