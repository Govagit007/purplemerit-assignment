"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BackLink, EmailChip, NETWORK_ERROR, StepBody, StepHeading } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { FieldMessage, PasswordInput } from "@/components/ui/input";
import { updateFlow, useGuardedFlow } from "@/lib/flow-store";
import { createAccount } from "@/lib/mock-api";
import { isStrongPassword } from "@/lib/validation";
import { useClearWhenLeft } from "@/lib/use-clear-when-left";

export default function CreatePasswordStep() {
  const flow = useGuardedFlow((s) => !!s.email);
  const router = useRouter();
  const [password, setPassword] = useState("");
  // Strength errors appear once the field is left (not on every keystroke), then update live.
  const [touched, setTouched] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  useClearWhenLeft(setPending, false);

  if (!flow?.email) return null;
  const email = flow.email;

  const strong = isStrongPassword(password);
  const error =
    submitError ??
    (touched && password && !strong ? "Password must be 8+ characters and include a letter, a number, and a symbol." : null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    if (!strong) {
      setTouched(true);
      return;
    }
    setPending(true);
    try {
      await createAccount(email, password);
      updateFlow({ signedIn: true });
      router.push("/onboarding/profile");
    } catch {
      setSubmitError(NETWORK_ERROR);
      setPending(false);
    }
  }

  return (
    <StepBody>
      <BackLink href="/signin" />
      <EmailChip email={email} />
      <StepHeading title="Create a password">You&apos;re creating a new Creators.app account.</StepHeading>

      <form noValidate onSubmit={onSubmit} className="mt-6">
        <label htmlFor="new-password" className="sr-only">
          Create a password
        </label>
        <PasswordInput
          id="new-password"
          autoComplete="new-password"
          autoFocus
          placeholder="Create a password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setSubmitError(null);
          }}
          onBlur={() => setTouched(true)}
          invalid={!!error}
          aria-describedby="password-help"
        />
        {error ? (
          // One line on desktop, as in the design (it runs slightly into the card padding there too).
          <FieldMessage id="password-help" className="mt-3 sm:-mr-12 sm:whitespace-nowrap">
            {error}
          </FieldMessage>
        ) : (
          <FieldMessage id="password-help" tone="hint" className="mt-3">
            Use 8+ characters with a mix of letters, numbers &amp; symbols.
          </FieldMessage>
        )}

        <Button type="submit" className="mt-6" disabled={!strong} loading={pending}>
          Create Account
        </Button>
      </form>
    </StepBody>
  );
}
