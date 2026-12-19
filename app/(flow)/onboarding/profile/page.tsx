"use client";

import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AvatarPicker } from "@/components/profile/avatar-picker";
import { PhotoDialog } from "@/components/profile/photo-dialog";
import { NETWORK_ERROR } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { FieldMessage, Input } from "@/components/ui/input";
import { updateFlow, useGuardedFlow, type Profile } from "@/lib/flow-store";
import { checkUsername, saveAccountProfile } from "@/lib/mock-api";
import { isValidUsername, normalizeUsername, validateAvatarFile } from "@/lib/validation";
import { useClearWhenLeft } from "@/lib/use-clear-when-left";

export default function ProfileStep() {
  const flow = useGuardedFlow((s) => !!s.signedIn);
  if (!flow) return null;
  return <ProfileForm initial={flow.profile} email={flow.email} />;
}

type UsernameError = { message: string; suggestions: string[] };

const TAKEN = "This username is already taken.";
const PHOTO_REQUIRED = "A profile photo is required";

function ProfileForm({ initial, email }: { initial?: Profile; email?: string }) {
  const router = useRouter();
  const [firstName, setFirstName] = useState(initial?.firstName ?? "");
  const [lastName, setLastName] = useState(initial?.lastName ?? "");
  const [username, setUsername] = useState(initial?.username ?? "");
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [usernameError, setUsernameError] = useState<UsernameError | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initial?.avatarUrl ?? null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [pickedSrc, setPickedSrc] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  useClearWhenLeft(setPending, false);
  // Availability answers arrive after a delay; drop any that are for a username no longer in the field.
  const latestUsername = useRef(username);

  const filled = !!firstName.trim() && !!lastName.trim() && isValidUsername(username);
  const formatError =
    usernameTouched && username && !isValidUsername(username)
      ? "Use 3–30 letters, numbers, dots or underscores, starting and ending with a letter or number."
      : null;
  const usernameMessage = usernameError?.message ?? formatError;

  async function checkAvailability(value: string) {
    if (!isValidUsername(value)) return;
    try {
      const result = await checkUsername(value, firstName, lastName);
      if (latestUsername.current !== value) return;
      setUsernameError(result.available ? null : { message: TAKEN, suggestions: result.suggestions });
    } catch {
      // Not fatal here: Continue re-checks and reports network problems.
    }
  }

  function onFile(file: File) {
    const problem = validateAvatarFile(file);
    if (problem) {
      setPhotoError(problem);
      return;
    }
    setPhotoError(null);
    setPickedSrc(URL.createObjectURL(file));
  }

  function closeDialog() {
    if (pickedSrc) URL.revokeObjectURL(pickedSrc);
    setPickedSrc(null);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending || !filled) return;
    if (!avatarUrl) {
      setPhotoError(PHOTO_REQUIRED);
      document.getElementById("avatar")?.focus();
      return;
    }
    setPending(true);
    setFormError(null);
    try {
      const result = await checkUsername(username, firstName, lastName);
      if (!result.available) {
        setUsernameError({ message: TAKEN, suggestions: result.suggestions });
        setPending(false);
        return;
      }
      const profile = { firstName: firstName.trim(), lastName: lastName.trim(), username, avatarUrl };
      updateFlow({ profile });
      if (email) saveAccountProfile(email, profile);
      router.push("/onboarding/website");
    } catch {
      setFormError(NETWORK_ERROR);
      setPending(false);
    }
  }

  // Design: black once fields are filled, purple when the photo is in too, grey while the photo error shows.
  const variant = photoError ? "muted" : avatarUrl ? "accent" : "primary";

  return (
    <div className="px-6 pt-10 pb-10 text-center sm:px-10 sm:pt-12 sm:pb-12">
      <h1 className="text-[28px] leading-[normal] font-bold text-heading">Complete your profile</h1>
      <p className="mt-6 text-sm leading-[normal] text-body">This is how fans will see you.</p>

      <form noValidate onSubmit={onSubmit} className="mt-6 text-left">
        <AvatarPicker
          avatarUrl={avatarUrl}
          invalid={!!photoError}
          describedBy={photoError ? "photo-error" : undefined}
          onFile={onFile}
        />
        {photoError && (
          // Figma styles the photo error apart from field errors: 16px icon, darker red text.
          <p
            id="photo-error"
            role="alert"
            className="mt-6 flex items-center justify-center gap-1.5 text-xs leading-[normal] text-[#9c2226] animate-message-in"
          >
            <Image
              src={photoError === PHOTO_REQUIRED ? "/icons/warning-danger.svg" : "/icons/warning.svg"}
              alt=""
              width={14}
              height={14}
              unoptimized
              className="m-px shrink-0"
            />
            {photoError}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="first-name" className="block text-[13px] leading-[normal] font-medium text-body">
              First Name
            </label>
            <Input
              id="first-name"
              autoComplete="given-name"
              placeholder="First name"
              className="mt-1.5"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="last-name" className="block text-[13px] leading-[normal] font-medium text-body">
              Last Name
            </label>
            <Input
              id="last-name"
              autoComplete="family-name"
              placeholder="Last name"
              className="mt-1.5"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
        </div>

        <label htmlFor="username" className="mt-6 block text-[13px] leading-[normal] font-medium text-body">
          Username
        </label>
        <Input
          id="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Choose a username"
          className="mt-1.5"
          value={username}
          onChange={(e) => {
            const next = normalizeUsername(e.target.value);
            latestUsername.current = next;
            setUsername(next);
            setUsernameError(null);
          }}
          onBlur={() => {
            setUsernameTouched(true);
            void checkAvailability(username);
          }}
          invalid={!!usernameMessage}
          aria-describedby={usernameMessage ? "username-error username-url" : "username-url"}
        />
        {usernameMessage && (
          <FieldMessage id="username-error" className="mt-1.5">
            {usernameMessage}
          </FieldMessage>
        )}
        {!!usernameError?.suggestions.length && (
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs leading-[normal] animate-message-in">
            <span className="text-[#73737a]">Try:</span>
            {usernameError.suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  latestUsername.current = s;
                  setUsername(s);
                  setUsernameError(null);
                }}
                className="rounded-full bg-[#f2f2f5] px-2.5 py-1 text-[#17171c] outline-none transition-colors hover:bg-field focus-visible:ring-2 focus-visible:ring-ink-900"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <p id="username-url" className="mt-6 text-center text-xs leading-[normal] text-hint">
          creators.app/{username || "username"}
        </p>

        {formError && (
          <FieldMessage id="profile-error" className="mt-4">
            {formError}
          </FieldMessage>
        )}

        <Button type="submit" variant={variant} className="mt-6" disabled={!filled} loading={pending}>
          Continue
        </Button>
      </form>

      <PhotoDialog
        src={pickedSrc}
        onClose={closeDialog}
        onSaved={(url) => {
          setAvatarUrl(url);
          setPhotoError(null);
          closeDialog();
        }}
        onUnreadable={() => {
          closeDialog();
          setPhotoError("We couldn't read that image. Please try another PNG or JPG.");
        }}
      />
    </div>
  );
}
