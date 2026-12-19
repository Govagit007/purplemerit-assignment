"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BackLink, EmailChip, NETWORK_ERROR, StepBody, StepHeading } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { FieldMessage, PasswordInput } from "@/components/ui/input";
import { updateFlow, useGuardedFlow } from "@/lib/flow-store";
import { useToast } from "@/components/dashboard/toast";
import { DEMO, isDemoAccount, signInWithPassword } from "@/lib/mock-api";
import { useClearWhenLeft } from "@/lib/use-clear-when-left";

export default function PasswordStep() {
  const flow = useGuardedFlow((s) => !!s.email);
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  useClearWhenLeft(setPending, false);
  const toast = useToast();
  const demo = !!flow?.email && isDemoAccount(flow.email);

  // Demo only: there's no real account behind the sample email, so say what its password is.
  useEffect(() => {
    if (demo) toast(`Demo account · the password is ${DEMO.password}`, undefined, "info");
  }, [demo, toast]);

  if (!flow?.email) return null;
  const email = flow.email;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending || !password) return;
    setPending(true);
    try {
      const account = await signInWithPassword(email, password);
      if (account?.profile) {
        // Onboarding already done, so skip profile + website (Figma dev note on 3a).
        updateFlow({ signedIn: true, profile: account.profile });
        router.push("/bookings");
        return;
      }
      if (account) {
        // Signed up earlier but left before finishing the profile: pick up where they stopped.
        updateFlow({ signedIn: true, profile: undefined });
        router.push("/onboarding/profile");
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
