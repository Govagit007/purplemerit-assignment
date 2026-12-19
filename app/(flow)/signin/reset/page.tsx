"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BackLink, EmailChip, NETWORK_ERROR, StepBody, StepHeading } from "@/components/auth/parts";
import { useToast } from "@/components/dashboard/toast";
import { Button } from "@/components/ui/button";
import { FieldMessage, PasswordInput } from "@/components/ui/input";
import { useGuardedFlow } from "@/lib/flow-store";
import { isResetLinkValid, resetPassword } from "@/lib/mock-api";
import { isStrongPassword } from "@/lib/validation";
import { useClearWhenLeft } from "@/lib/use-clear-when-left";

/** Where the reset link lands: not a Figma frame, so it reuses the "Create a password" card. */
export default function ResetPasswordStep() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}

function ResetForm() {
  const flow = useGuardedFlow((s) => !!s.email);
  const router = useRouter();
  const toast = useToast();
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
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
      if ((await resetPassword(email, token, password)) === "expired") {
        setExpired(true);
        setPending(false);
        return;
      }
      router.push("/signin/password");
      toast("Password updated · log in with your new password");
    } catch {
      setSubmitError(NETWORK_ERROR);
      setPending(false);
    }
  }

  // Checked on open too, so a used or outdated link says so before the user types a new password.
  if (expired || !isResetLinkValid(email, token)) {
    return (
      <StepBody>
        <BackLink href="/signin/password" />
        <EmailChip email={email} />
        <StepHeading title="This link has expired">Reset links work once. Request a new one to set your password.</StepHeading>
        <Link
          href="/signin/forgot"
          className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-ink-900 text-base font-semibold text-white transition-colors outline-none hover:bg-ink-800 focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2"
        >
          Send a new link
        </Link>
      </StepBody>
    );
  }

  return (
    <StepBody>
      <BackLink href="/signin/check-inbox" />
      <EmailChip email={email} />
      <StepHeading title="Set a new password">Choose a new password for your Creators.app account.</StepHeading>

      <form noValidate onSubmit={onSubmit} className="mt-6">
        <label htmlFor="reset-password" className="sr-only">
          New password
        </label>
        <PasswordInput
          id="reset-password"
          autoComplete="new-password"
          autoFocus
          placeholder="New password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setSubmitError(null);
          }}
          onBlur={() => setTouched(true)}
          invalid={!!error}
          aria-describedby="reset-help"
        />
        {error ? (
          <FieldMessage id="reset-help" className="mt-3">
            {error}
          </FieldMessage>
        ) : (
          <FieldMessage id="reset-help" tone="hint" className="mt-3">
            Use 8+ characters with a mix of letters, numbers &amp; symbols.
          </FieldMessage>
        )}

        <Button type="submit" className="mt-6" disabled={!strong} loading={pending}>
          Update Password
        </Button>
      </form>
    </StepBody>
  );
}
