// shortcut: in-browser mock backend with fixed demo data; replace these functions with real API calls when a backend exists.
// Every screen talks only to this module, so swapping it out touches nothing else.
import type { Profile } from "./flow-store";
import { suggestUsernames } from "./validation";

export const DEMO = {
  existingEmail: "aanya@example.com",
  password: "Creator@123",
  // Returning creators already finished onboarding, so they go straight to the dashboard.
  existingProfile: { firstName: "Aanya", lastName: "Kapoor", username: "aanya", avatarUrl: "" } satisfies Profile,
  otpCode: "123456",
  // "aanya" belongs to the existing demo account, which is also the "Username taken" example in Figma.
  takenUsernames: new Set(["aanya", "admin", "support", "creator", "maya", "mayachen"]),
};

const delay = (ms = 650) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export type AccountKind = "existing" | "new";

export async function lookupAccount(email: string): Promise<AccountKind> {
  await delay();
  return email.trim().toLowerCase() === DEMO.existingEmail ? "existing" : "new";
}

/** The existing account's saved profile, or null for a wrong email/password. */
export async function signInWithPassword(email: string, password: string): Promise<Profile | null> {
  await delay();
  const ok = email.trim().toLowerCase() === DEMO.existingEmail && password === DEMO.password;
  return ok ? DEMO.existingProfile : null;
}

export async function createAccount(_email: string, _password: string): Promise<void> {
  await delay(800);
}

export async function sendPasswordReset(_email: string): Promise<void> {
  await delay();
}

export async function sendOtp(_phone: string): Promise<void> {
  await delay();
}

export async function verifyOtp(_phone: string, code: string): Promise<boolean> {
  await delay();
  return code === DEMO.otpCode;
}

export async function signInWithProvider(_provider: "google" | "apple"): Promise<void> {
  await delay(900);
}

export type UsernameCheck = { available: true } | { available: false; suggestions: string[] };

export async function checkUsername(username: string, firstName: string, lastName: string): Promise<UsernameCheck> {
  await delay(450);
  const isTaken = (u: string) => DEMO.takenUsernames.has(u);
  return isTaken(username)
    ? { available: false, suggestions: suggestUsernames(firstName, lastName, isTaken) }
    : { available: true };
}

/** Pretends to upload the cropped photo; fails while the browser is offline so the "Upload failed" state is reachable. */
export async function uploadAvatar(dataUrl: string): Promise<string> {
  await delay(900);
  if (!navigator.onLine) throw new Error("offline");
  return dataUrl;
}

export async function saveAvailability(_availability: unknown): Promise<void> {
  await delay(1100);
}

export async function cancelBookedCalls(_ids: string[]): Promise<void> {
  await delay(600);
}

export async function requestBooking(_details: unknown): Promise<void> {
  await delay(900);
}

export async function respondToRequest(_id: string, _decision: "accept" | "decline", _note?: string): Promise<void> {
  await delay(500);
}
